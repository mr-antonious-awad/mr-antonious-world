import * as THREE from 'three';
import { resolveCollisions } from './world.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { dressDetective } from './detective.js';

const MAT = {
  skin: new THREE.MeshStandardMaterial({ color: 0xe3b58c, roughness: 0.75 }),
  navy: new THREE.MeshStandardMaterial({ color: 0x16233f, roughness: 0.8 }),
  navy2: new THREE.MeshStandardMaterial({ color: 0x1d2e52, roughness: 0.8 }),
  gold: new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.35, metalness: 0.7 }),
  pants: new THREE.MeshStandardMaterial({ color: 0x22314f, roughness: 0.85 }),
  shoe: new THREE.MeshStandardMaterial({ color: 0x2b2b33, roughness: 0.7 }),
  hair: new THREE.MeshStandardMaterial({ color: 0x241a14, roughness: 0.9 }),
  eye: new THREE.MeshStandardMaterial({ color: 0x1b1b22, roughness: 0.4 }),
  white: new THREE.MeshStandardMaterial({ color: 0xf7f7f2, roughness: 0.6 }),
  cape: new THREE.MeshStandardMaterial({ color: 0x7d1f2f, roughness: 0.85, side: THREE.DoubleSide })
};

export class Player {
  constructor(scene, heightAt) {
    this.heightAt = heightAt;
    this.pos = new THREE.Vector3(0, heightAt(0, 28), 28);
    this.vel = new THREE.Vector3();
    this.yaw = Math.PI;
    this.grounded = true;
    this.radius = 0.45;
    this.speedMul = 1;
    this.phase = 0;
    this.speed = 0;
    this.jumpHeld = false;
    this.stepTimer = 0;
    this.root = new THREE.Group();
    this.root.position.copy(this.pos);
    this.root.rotation.y = this.yaw;
    scene.add(this.root);
    this._build();
    this._loadModel();
  }

  _loadModel() {
    const loader = new GLTFLoader();
    loader.load('./assets/farmer.glb', (gltf) => {
      const model = gltf.scene;
      dressDetective(model);
      const box = new THREE.Box3().setFromObject(model);
      const h = box.max.y - box.min.y || 1;
      model.scale.setScalar(2.02 / h);
      box.setFromObject(model);
      model.position.y = -box.min.y;
      model.rotation.y = Math.PI;
      model.traverse((o) => {
        if (o.isMesh) {
          o.castShadow = true;
          o.receiveShadow = true;
          if (o.material) { o.material.envMapIntensity = 1.0; o.material.roughness = Math.min(1, (o.material.roughness ?? 0.8)); }
        }
      });
      this.root.add(model);
      this.model = model;
      this.body.visible = false;
      this.mixer = new THREE.AnimationMixer(model);
      this.actions = {};
      const pick = (re) => gltf.animations.find((c) => re.test(c.name));
      const idle = pick(/\|Idle$/i) || pick(/Idle$/i);
      const walk = pick(/\|Walk$/i) || pick(/Walk$/i);
      const run = pick(/\|Run$/i) || pick(/Run$/i);
      if (idle) this.actions.Idle = this.mixer.clipAction(idle);
      if (walk) this.actions.Walk = this.mixer.clipAction(walk);
      if (run) this.actions.Run = this.mixer.clipAction(run);
      this.current = this.actions.Idle || null;
      if (this.current) this.current.play();
      this.modelReady = true;
    }, undefined, (err) => { console.warn('detective model failed, using built-in rig', err); });
  }

  _setAction(name) {
    if (!this.actions || !this.actions[name] || this.current === this.actions[name]) return;
    const next = this.actions[name];
    if (this.current) this.current.fadeOut(0.22);
    next.reset().fadeIn(0.22).play();
    this.current = next;
  }

  _shadowBlob() {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(32, 32, 2, 32, 32, 31);
    g.addColorStop(0, 'rgba(0,0,0,0.5)');
    g.addColorStop(0.6, 'rgba(0,0,0,0.22)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    return m;
  }

  _build() {
    const R = this.root;
    // ظل ناعم دائم تحت اللاعب
    this.blob = this._shadowBlob();
    this.blob.position.y = 0.03;
    R.add(this.blob);

    const body = new THREE.Group();
    body.position.y = 0;
    R.add(body);
    this.body = body;

    // الحوض + الجسم
    const hips = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.16, 6, 12), MAT.pants);
    hips.position.y = 0.95;
    body.add(hips);

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.29, 0.38, 8, 16), MAT.navy);
    torso.position.y = 1.33;
    body.add(torso);

    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.31, 16, 12), MAT.navy2);
    chest.position.y = 1.5;
    chest.scale.set(1, 0.8, 0.82);
    body.add(chest);

    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.045, 8, 20), MAT.gold);
    belt.rotation.x = Math.PI / 2;
    belt.position.y = 1.08;
    body.add(belt);

    const emblem = new THREE.Mesh(new THREE.CircleGeometry(0.1, 16), MAT.gold);
    emblem.position.set(0, 1.52, 0.27);
    body.add(emblem);

    // الرأس
    const head = new THREE.Group();
    head.position.y = 1.83;
    body.add(head);
    this.head = head;
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.245, 20, 16), MAT.skin);
    skull.scale.set(1, 1.05, 0.98);
    head.add(skull);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.252, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.58), MAT.hair);
    hair.position.y = 0.02;
    head.add(hair);
    [-1, 1].forEach((d) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), MAT.white);
      eye.position.set(d * 0.085, 0.02, 0.222);
      head.add(eye);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), MAT.eye);
      pupil.position.set(d * 0.085, 0.02, 0.258);
      head.add(pupil);
    });

    // الذراعين
    this.arms = [];
    [-1, 1].forEach((d) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(d * 0.33, 1.6, 0);
      body.add(shoulder);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.24, 5, 10), MAT.navy);
      upper.position.y = -0.19;
      shoulder.add(upper);
      const elbow = new THREE.Group();
      elbow.position.y = -0.36;
      shoulder.add(elbow);
      const fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.22, 5, 10), MAT.navy2);
      fore.position.y = -0.17;
      elbow.add(fore);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), MAT.skin);
      hand.position.y = -0.34;
      elbow.add(hand);
      this.arms.push({ shoulder, elbow, side: d });
    });

    // الرجلين
    this.legs = [];
    [-1, 1].forEach((d) => {
      const hip = new THREE.Group();
      hip.position.set(d * 0.14, 0.92, 0);
      body.add(hip);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.26, 5, 10), MAT.pants);
      thigh.position.y = -0.2;
      hip.add(thigh);
      const knee = new THREE.Group();
      knee.position.y = -0.42;
      hip.add(knee);
      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.26, 5, 10), MAT.pants);
      shin.position.y = -0.18;
      knee.add(shin);
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.11, 0.32), MAT.shoe);
      shoe.position.set(0, -0.36, 0.06);
      knee.add(shoe);
      this.legs.push({ hip, knee, side: d });
    });

    // عباءة
    const capeGeo = new THREE.PlaneGeometry(0.5, 0.78, 5, 7);
    capeGeo.translate(0, -0.39, 0);
    this.cape = new THREE.Mesh(capeGeo, MAT.cape);
    this.cape.position.set(0, 1.58, -0.19);
    this.cape.castShadow = true;
    body.add(this.cape);
    this.capeBase = capeGeo.attributes.position.array.slice(0);

    R.traverse((o) => { if (o.isMesh && o !== this.blob) { o.castShadow = true; o.receiveShadow = true; } });
  }

  jump() {
    if (this.grounded) {
      this.vel.y = 9.4;
      this.grounded = false;
      return true;
    }
    return false;
  }

  update(dt, input, camYaw, colliders) {
    const fwd = new THREE.Vector3(-Math.sin(camYaw), 0, -Math.cos(camYaw));
    const right = new THREE.Vector3(-fwd.z, 0, fwd.x);
    const move = new THREE.Vector3();
    move.addScaledVector(fwd, input.forward || 0);
    move.addScaledVector(right, input.strafe || 0);
    const mag = Math.min(1, move.length());
    if (mag > 0.02) move.normalize();

    const maxSpeed = (input.run ? 6.8 : 3.6) * mag * (this.speedMul || 1);
    const target = move.clone().multiplyScalar(maxSpeed);
    const accel = this.grounded ? 14 : 6;
    const k = 1 - Math.exp(-accel * dt);
    this.vel.x += (target.x - this.vel.x) * k;
    this.vel.z += (target.z - this.vel.z) * k;

    // جاذبية
    this.vel.y -= 26 * dt;
    this.pos.x += this.vel.x * dt;
    this.pos.z += this.vel.z * dt;
    this.pos.y += this.vel.y * dt;

    if (colliders) resolveCollisions(this.pos, this.radius, colliders);

    const ground = this.heightAt(this.pos.x, this.pos.z);
    if (this.pos.y <= ground) {
      this.pos.y = ground;
      this.vel.y = 0;
      this.grounded = true;
    } else {
      this.grounded = false;
    }

    this.speed = Math.hypot(this.vel.x, this.vel.z);

    // اتجاه الجسم
    if (mag > 0.05 && this.speed > 0.15) {
      const targetYaw = Math.atan2(this.vel.x, this.vel.z);
      let diff = targetYaw - this.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.yaw += diff * Math.min(1, dt * 12);
    }

    this.root.position.copy(this.pos);
    this.root.rotation.y = this.yaw;

    // أنيميشن
    if (this.mixer) {
      this.mixer.update(dt);
      if (!this.grounded) this._setAction('Idle');
      else if (this.speed > 4.2) this._setAction('Run');
      else if (this.speed > 0.4) this._setAction('Walk');
      else this._setAction('Idle');
    }
    const running = this.speed > 4.2;
    const moving = this.speed > 0.35;
    if (moving && this.grounded) {
      this.phase += dt * (running ? 12.5 : 8.2) * Math.min(1.35, this.speed / 3.4);
      this.stepTimer += dt * (running ? 1.9 : 1.25);
    } else if (!this.grounded) {
      this.phase += dt * 2;
    }
    const amp = moving ? Math.min(1, this.speed / 6.2) * (running ? 1 : 0.62) : 0;

    if (this.modelReady) {
      // الموديل الحقيقي بيتحرك بالأنيميشن بتاعه
    } else if (this.grounded) {
      const sw = Math.sin(this.phase);
      this.legs[0].hip.rotation.x = sw * amp * 0.95;
      this.legs[1].hip.rotation.x = -sw * amp * 0.95;
      this.legs[0].knee.rotation.x = Math.max(0, -sw) * amp * 1.25;
      this.legs[1].knee.rotation.x = Math.max(0, sw) * amp * 1.25;
      this.arms[0].shoulder.rotation.x = -sw * amp * 0.8;
      this.arms[1].shoulder.rotation.x = sw * amp * 0.8;
      this.arms[0].elbow.rotation.x = -0.35 - Math.max(0, sw) * amp * 0.5;
      this.arms[1].elbow.rotation.x = -0.35 - Math.max(0, -sw) * amp * 0.5;
      this.body.position.y = Math.abs(Math.sin(this.phase)) * 0.045 * amp;
      this.body.rotation.x = amp * 0.09;
      this.body.rotation.z = Math.sin(this.phase) * amp * 0.03;
    } else {
      const t = Math.min(1, Math.abs(this.vel.y) / 9);
      this.legs[0].hip.rotation.x = -0.55 - t * 0.25;
      this.legs[1].hip.rotation.x = 0.35;
      this.legs[0].knee.rotation.x = 0.9;
      this.legs[1].knee.rotation.x = 0.25;
      this.arms[0].shoulder.rotation.x = -1.9;
      this.arms[1].shoulder.rotation.x = -1.9;
      this.arms[0].elbow.rotation.x = -0.5;
      this.arms[1].elbow.rotation.x = -0.5;
      this.body.position.y = 0;
      this.body.rotation.x = -0.08;
      this.body.rotation.z = 0;
    }

    // تنفّس في الوقوف
    if (!moving && this.grounded) {
      const b = Math.sin(performance.now() * 0.0016);
      this.body.position.y = b * 0.012;
      this.arms[0].shoulder.rotation.x = -0.12 + b * 0.04;
      this.arms[1].shoulder.rotation.x = -0.12 - b * 0.04;
      this.arms[0].elbow.rotation.x = -0.3;
      this.arms[1].elbow.rotation.x = -0.3;
      this.legs[0].hip.rotation.x = 0; this.legs[1].hip.rotation.x = 0;
      this.legs[0].knee.rotation.x = 0; this.legs[1].knee.rotation.x = 0;
      this.head.rotation.y = Math.sin(performance.now() * 0.0006) * 0.25;
    } else {
      this.head.rotation.y *= 0.9;
    }

    // العباءة
    const arr = this.cape.geometry.attributes.position.array;
    for (let i = 0; i < arr.length; i += 3) {
      const ox = this.capeBase[i], oy = this.capeBase[i + 1];
      const kk = -oy / 0.78;
      arr[i + 2] = this.capeBase[i + 2] + Math.sin(oy * 6 + performance.now() * 0.006) * 0.06 * kk + this.speed * 0.05 * kk;
    }
    this.cape.geometry.attributes.position.needsUpdate = true;
    this.cape.rotation.x = 0.12 + Math.min(0.7, this.speed * 0.09);

    this.blob.position.y = ground - this.pos.y + 0.03;
    this.blob.material.opacity = this.grounded ? 0.85 : 0.45;
    const s = THREE.MathUtils.clamp(1 - (this.pos.y - ground) * 0.12, 0.55, 1);
    this.blob.scale.setScalar(s);
  }
}
