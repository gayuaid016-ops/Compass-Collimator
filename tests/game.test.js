import test from 'node:test';
import assert from 'node:assert/strict';

import { GAME_CONFIG } from '../src/config.js';
import { GAME_STATES, GameStateManager } from '../src/core/gameState.js';
import {
  angleToVector,
  normalizeAngleDeg,
  rayCircleIntersection,
  shortestAngleDiffDeg,
} from '../src/core/geometry.js';
import { clampRigToChart, computeCollimationQuality } from '../src/core/physics.js';
import { updateAperturesWithRayHits } from '../src/core/collision.js';
import { CompassEntity } from '../src/entities/compass.js';
import { CollimatorEntity } from '../src/entities/collimator.js';
import { ParticleBeam } from '../src/entities/particleBeam.js';
import { ApertureEntity } from '../src/entities/aperture.js';
import { StormEntity } from '../src/entities/storm.js';
import { BatterySystem } from '../src/systems/batterySystem.js';
import { DashSystem } from '../src/systems/dashSystem.js';
import { BeamSystem } from '../src/systems/beamSystem.js';
import { ScoringSystem } from '../src/systems/scoringSystem.js';
import { SaveSystem } from '../src/systems/saveSystem.js';
import { createLevel1 } from '../src/levels/level1.js';
import { createLevel2 } from '../src/levels/level2.js';

test('GameStateManager supports all 11 required states and valid transitions', () => {
  assert.equal(Object.keys(GAME_STATES).length, 11);
  const fsm = new GameStateManager(GAME_STATES.MAIN_MENU);
  assert.equal(fsm.current, GAME_STATES.MAIN_MENU);

  fsm.transition(GAME_STATES.INSTRUCTIONS);
  assert.equal(fsm.current, GAME_STATES.INSTRUCTIONS);
  fsm.transition(GAME_STATES.MAIN_MENU);
  fsm.transition(GAME_STATES.LEVEL_SELECT);
  fsm.transition(GAME_STATES.LEVEL_1_PLAYING);
  assert.equal(fsm.isPlaying(), true);

  fsm.transition(GAME_STATES.LEVEL_1_PAUSED);
  assert.equal(fsm.isPaused(), true);
  fsm.transition(GAME_STATES.LEVEL_1_PLAYING);
  fsm.transition(GAME_STATES.LEVEL_1_COMPLETED);
  fsm.transition(GAME_STATES.LEVEL_2_PLAYING);
  fsm.transition(GAME_STATES.LEVEL_2_PAUSED);
  fsm.transition(GAME_STATES.LEVEL_2_PLAYING);
  fsm.transition(GAME_STATES.LEVEL_2_COMPLETED);
  fsm.transition(GAME_STATES.FINAL_VICTORY);
  assert.equal(fsm.current, GAME_STATES.FINAL_VICTORY);

  assert.throws(() => fsm.transition(GAME_STATES.LEVEL_1_PAUSED));
});

test('Geometry and physics helpers compute angles, vectors, and ray intersections', () => {
  assert.equal(normalizeAngleDeg(-15), 345);
  assert.equal(normalizeAngleDeg(370), 10);
  assert.equal(shortestAngleDiffDeg(350, 10), 20);
  assert.equal(shortestAngleDiffDeg(10, 350), -20);

  const vec = angleToVector(90);
  assert.ok(Math.abs(vec.x) < 1e-6);
  assert.ok(Math.abs(vec.y - 1) < 1e-6);

  const hit = rayCircleIntersection(0, 0, 1, 0, 100, 0, 10);
  assert.ok(hit);
  assert.ok(Math.abs(hit.t - 90) < 1e-6);
  assert.equal(rayCircleIntersection(0, 0, 1, 0, -50, 0, 10), null);

  const clamped = clampRigToChart(-500, 5000);
  assert.ok(clamped.x >= GAME_CONFIG.chartBounds.left);
  assert.ok(clamped.y <= GAME_CONFIG.chartBounds.bottom);
});

test('Compass needle rotates smoothly and wraps degrees properly', () => {
  const compass = new CompassEntity({ id: 1, x: 200, y: 200, angleDeg: 5 });
  compass.rotate(-1, 0.25, 100);
  assert.ok(compass.angleDeg > 300 || compass.angleDeg < 5);

  compass.pointToward(200, 300);
  assert.ok(Math.abs(compass.angleDeg - 90) < 1e-6);
});

test('Collimator and particle beam require narrowed width and angle alignment', () => {
  const beam = new ParticleBeam({ widthDeg: 28 });
  beam.narrow(0.8);
  assert.ok(beam.widthDeg < 28);

  const wideCheck = computeCollimationQuality(10, 10, 26);
  assert.equal(wideCheck.isCollimated, false);

  const misalignedCheck = computeCollimationQuality(10, 50, 8);
  assert.equal(misalignedCheck.isCollimated, false);

  const optimalCheck = computeCollimationQuality(12, 13, 8);
  assert.equal(optimalCheck.isCollimated, true);
  assert.ok(optimalCheck.quality > 0.8);
});

test('BeamSystem produces parallel rays and activates target apertures on valid alignment', () => {
  const rig = {
    id: 1,
    compass: new CompassEntity({ id: 1, x: 200, y: 300, angleDeg: 0 }),
    collimator: new CollimatorEntity({ angleDeg: 0 }),
    particleBeam: new ParticleBeam({ widthDeg: 8 }),
  };
  const aperture = new ApertureEntity({
    id: 1,
    x: 600,
    y: 300,
    radius: 28,
    requiredAngleDeg: 0,
    angleToleranceDeg: 10,
    chargeDuration: 0.5,
  });

  const beamSystem = new BeamSystem();
  const outputs = beamSystem.traceAll([rig], [aperture], []);
  assert.equal(outputs[0].isCollimated, true);
  assert.equal(outputs[0].rays.length, 3);
  assert.equal(outputs[0].hitAperture.id, 1);

  const res = updateAperturesWithRayHits(0.6, [aperture], outputs);
  assert.equal(res.newlyActivated.length, 1);
  assert.equal(aperture.activated, true);
});

test('Misaligned or wrong-angle beam does not activate aperture and triggers misalignment event', () => {
  const rig = {
    id: 1,
    compass: new CompassEntity({ id: 1, x: 200, y: 300, angleDeg: 0 }),
    collimator: new CollimatorEntity({ angleDeg: 0 }),
    particleBeam: new ParticleBeam({ widthDeg: 8 }),
  };
  const aperture = new ApertureEntity({
    id: 1,
    x: 600,
    y: 300,
    radius: 28,
    requiredAngleDeg: 180,
    angleToleranceDeg: 10,
    chargeDuration: 0.5,
  });

  const beamSystem = new BeamSystem();
  const outputs = beamSystem.traceAll([rig], [aperture], []);
  const res = updateAperturesWithRayHits(0.5, [aperture], outputs);
  assert.equal(aperture.activated, false);
  assert.equal(res.misaligned.length, 1);
});

test('Dual-battery system drains Battery A & B, enforces lockout, and recovers', () => {
  const battery = new BatterySystem();
  assert.equal(battery.canUsePrimaryControls(), true);

  for (let i = 0; i < 12; i++) {
    battery.consumePrimary(1.0, 1.0);
  }
  assert.equal(battery.batteryALocked, true);
  assert.equal(battery.canUsePrimaryControls(), false);

  // First update closes out the active drain frame; subsequent idle updates recharge Battery A
  battery.update(0.016);
  battery.update(2.0);
  assert.equal(battery.batteryALocked, false);
  assert.ok(battery.batteryA > 0);

  const beforeB = battery.batteryB;
  assert.equal(battery.consumeDash(28), true);
  assert.equal(battery.batteryB, beforeB - 28);
  battery.update(0.016, { isDashing: false });
  battery.update(1.0, { isDashing: false });
  assert.ok(battery.batteryB > beforeB - 28);
});

test('DashSystem dashes rig along azimuth heading, consumes Battery B, and enforces cooldown', () => {
  const battery = new BatterySystem();
  const dash = new DashSystem();
  const rig = {
    id: 1,
    compass: new CompassEntity({ id: 1, x: 300, y: 360, angleDeg: 0 }),
  };

  const first = dash.triggerDash(rig, battery);
  assert.equal(first.ok, true);
  assert.ok(battery.batteryB < 100);

  const secondImmediate = dash.triggerDash(rig, battery);
  assert.equal(secondImmediate.ok, false);
  assert.equal(secondImmediate.reason, 'COOLDOWN');

  for (let i = 0; i < 10; i++) dash.update(0.05);
  assert.ok(rig.compass.x > 400);
});

test('Declination storms shift dynamically, collide with rigs, and obstruct beams', () => {
  const storm = new StormEntity({
    id: 1,
    x: 420,
    y: 300,
    radius: 55,
    patrolAxis: 'y',
    patrolAmplitude: 90,
    patrolSpeed: 1.5,
  });
  storm.update(0.5, 1.0);
  assert.notEqual(storm.y, 300);

  storm.x = 420;
  storm.y = 300;
  const rig = {
    id: 1,
    compass: new CompassEntity({ id: 1, x: 200, y: 300, angleDeg: 0 }),
    collimator: new CollimatorEntity({ angleDeg: 0 }),
    particleBeam: new ParticleBeam({ widthDeg: 8 }),
  };
  const aperture = new ApertureEntity({
    id: 1,
    x: 700,
    y: 300,
    radius: 26,
    requiredAngleDeg: 0,
  });

  const beamSystem = new BeamSystem();
  const outputs = beamSystem.traceAll([rig], [aperture], [storm]);
  assert.equal(outputs[0].blockedByStorm, true);
  assert.equal(outputs[0].hitAperture, null);

  rig.compass.x = 420;
  assert.equal(storm.intersectsRig(rig), true);
});

test('Level 1 and Level 2 definitions load cleanly with expected counts', () => {
  const lvl1 = createLevel1();
  assert.equal(lvl1.number, 1);
  assert.equal(lvl1.rigs.length, 1);
  assert.equal(lvl1.apertures.length, 2);
  assert.equal(lvl1.storms.length, 0);

  const lvl2 = createLevel2();
  assert.equal(lvl2.number, 2);
  assert.equal(lvl2.rigs.length, 3);
  assert.equal(lvl2.apertures.length, 4);
  assert.equal(lvl2.storms.length, 3);
  assert.equal(lvl2.timeLimitSec, 120);
});

test('ScoringSystem and SaveSystem track scores, timers, and LocalStorage persistence', () => {
  const scoring = new ScoringSystem();
  scoring.reset(10);
  scoring.rewardApertureActivation(1);
  assert.ok(scoring.getDisplayScore() >= 350);

  const beforePenalty = scoring.getDisplayScore();
  scoring.penalizeMisalignment();
  assert.ok(scoring.getDisplayScore() < beforePenalty);

  assert.equal(scoring.updateTimer(11), true);

  const storeMap = new Map();
  const mockStorage = {
    getItem: (k) => (storeMap.has(k) ? storeMap.get(k) : null),
    setItem: (k, v) => storeMap.set(k, String(v)),
  };
  const save = new SaveSystem(mockStorage);
  save.recordLevelCompletion(1, 780);
  const loaded = save.load();
  assert.equal(loaded.level1Completed, true);
  assert.equal(loaded.level2Unlocked, true);
  assert.equal(loaded.level1Best, 780);
});
