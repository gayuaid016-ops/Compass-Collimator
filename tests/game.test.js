import test from 'node:test';
import assert from 'node:assert/strict';

import { GAME_CONFIG } from '../src/config.js';
import {
  GAME_STATES,
  GameStateManager,
  TOTAL_CAMPAIGN_LEVELS,
  getCompletedState,
  getPausedState,
  getPlayingState,
} from '../src/core/gameState.js';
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
import { ReefEntity } from '../src/entities/reef.js';
import { ReflectorEntity } from '../src/entities/reflector.js';
import { CapacitorBuoyEntity } from '../src/entities/capacitorBuoy.js';
import { BatterySystem } from '../src/systems/batterySystem.js';
import { DashSystem } from '../src/systems/dashSystem.js';
import { BeamSystem } from '../src/systems/beamSystem.js';
import { ScoringSystem } from '../src/systems/scoringSystem.js';
import { SaveSystem } from '../src/systems/saveSystem.js';
import { createLevel1 } from '../src/levels/level1.js';
import { createLevel2 } from '../src/levels/level2.js';
import { LEVEL_CATALOG, TOTAL_LEVELS, createLevel } from '../src/levels/levelRegistry.js';

test('GameStateManager supports all 10-level campaign states and valid transitions', () => {
  assert.equal(TOTAL_CAMPAIGN_LEVELS, 10);
  assert.equal(Object.keys(GAME_STATES).length, 35);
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

  for (let lvl = 2; lvl <= 10; lvl++) {
    fsm.transition(getPlayingState(lvl));
    assert.equal(fsm.getActiveLevelNumber(), lvl);
    fsm.transition(getPausedState(lvl));
    assert.equal(fsm.isPaused(), true);
    fsm.transition(getPlayingState(lvl));
    fsm.transition(getCompletedState(lvl));
    assert.equal(fsm.isCompleted(), true);
  }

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
  assert.equal(save.isLevelUnlocked(2), true);
  assert.equal(save.isLevelUnlocked(3), false);

  for (let lvl = 2; lvl <= 10; lvl++) {
    save.recordLevelCompletion(lvl, 800 + lvl * 25);
  }
  const finalSave = save.load();
  assert.equal(finalSave.unlockedLevel, 10);
  assert.equal(finalSave.completedLevels[10], true);
  assert.ok(finalSave.totalScore > 8000);
});

test('Reef blocks beams, Brass Mirrors reflect parallel rays, and Capacitor Buoys boost recharge', () => {
  const rig = {
    id: 1,
    compass: new CompassEntity({ id: 1, x: 190, y: 210, angleDeg: 349 }),
    collimator: new CollimatorEntity({ angleDeg: 349 }),
    particleBeam: new ParticleBeam({ widthDeg: 8 }),
  };
  const reef = new ReefEntity({ id: 1, x: 585, y: 228, radius: 46 });
  const reflector = new ReflectorEntity({ id: 1, x: 520, y: 145, length: 96, angleDeg: 3 });
  const aperture = new ApertureEntity({
    id: 1,
    x: 860,
    y: 250,
    radius: 26,
    requiredAngleDeg: 17,
    angleToleranceDeg: 12,
  });

  const beamSystem = new BeamSystem();
  // Mirror reflection hits shielded aperture cleanly
  const mirrorOut = beamSystem.traceAll([rig], [aperture], [], {
    reefs: [reef],
    reflectors: [reflector],
  });
  assert.equal(mirrorOut[0].isCollimated, true);
  assert.equal(mirrorOut[0].hitAperture?.id, 1);
  assert.equal(aperture.isAngleAccepted(mirrorOut[0].rayAngleDeg), true);

  // Direct aim through reef is blocked
  rig.compass.angleDeg = 4;
  rig.collimator.angleDeg = 4;
  const blockedOut = beamSystem.traceAll([rig], [aperture], [], {
    reefs: [reef],
    reflectors: [reflector],
  });
  assert.equal(blockedOut[0].hitAperture, null);

  const buoy = new CapacitorBuoyEntity({ id: 1, x: 190, y: 210, radius: 95, rechargeBoost: 2.2 });
  assert.equal(buoy.checkRigs([rig]), true);
});

test('All 10 levels instantiate cleanly and every aperture has a valid reachable sightline', () => {
  assert.equal(TOTAL_LEVELS, 10);
  assert.equal(LEVEL_CATALOG.length, 10);

  const beamSystem = new BeamSystem();

  for (let lvlNum = 1; lvlNum <= 10; lvlNum++) {
    const level = createLevel(lvlNum);
    assert.equal(level.number, lvlNum);
    assert.ok(level.rigs.length >= 1);
    assert.ok(level.apertures.length >= 2);
    assert.equal(typeof level.getGuidance(level.rigs[0], level.apertures), 'string');

    // Verify no rig starts overlapping any reef or storm at t=0
    for (const rig of level.rigs) {
      for (const reef of level.reefs || []) {
        assert.equal(
          reef.intersectsRig(rig),
          false,
          `Level ${lvlNum} rig #${rig.id} should not start inside reef ${reef.label}`
        );
      }
      for (const storm of level.storms || []) {
        assert.equal(
          storm.intersectsRig(rig),
          false,
          `Level ${lvlNum} rig #${rig.id} should not start inside storm #${storm.id}`
        );
      }
    }

    // Verify each aperture can receive a collimated, angle-accepted ray from at least one rig
    // (either from initial rig positions, after up to 2 tactical dashes, or via reflector bounce)
    for (const ap of level.apertures) {
      let solved = false;
      const testRigs = level.rigs.map((r) => ({
        id: r.id,
        compass: new CompassEntity({ id: r.id, x: r.compass.x, y: r.compass.y, angleDeg: 0 }),
        collimator: new CollimatorEntity({ angleDeg: 0 }),
        particleBeam: new ParticleBeam({ widthDeg: Math.min(8, level.maxBeamWidthDeg ?? 8) }),
      }));

      // Candidate rig positions: original + tactical dash offsets (North, South, East)
      const candidates = [];
      for (const baseRig of testRigs) {
        candidates.push({ rig: baseRig, x: baseRig.compass.x, y: baseRig.compass.y });
        candidates.push({ rig: baseRig, x: baseRig.compass.x, y: Math.max(145, baseRig.compass.y - 140) });
        candidates.push({ rig: baseRig, x: baseRig.compass.x, y: Math.min(570, baseRig.compass.y + 140) });
        candidates.push({ rig: baseRig, x: Math.min(1100, baseRig.compass.x + 150), y: baseRig.compass.y });
      }

      for (const cand of candidates) {
        if (solved) break;
        cand.rig.compass.x = cand.x;
        cand.rig.compass.y = cand.y;

        // Sweep full 360 deg in 1 deg steps (tests both direct & mirror-reflected lines)
        for (let deg = 0; deg < 360; deg += 1) {
          cand.rig.compass.angleDeg = deg;
          cand.rig.collimator.angleDeg = deg;
          const out = beamSystem.traceAll([cand.rig], level.apertures, [], {
            reefs: level.reefs || [],
            reflectors: level.reflectors || [],
            maxBeamWidthDeg: level.maxBeamWidthDeg ?? null,
          })[0];
          if (out.isCollimated && out.hitAperture?.id === ap.id && ap.isAngleAccepted(out.rayAngleDeg)) {
            solved = true;
            break;
          }
        }
      }

      assert.equal(solved, true, `Level ${lvlNum} aperture ${ap.label} must have a valid reachable solution`);
    }
  }
});
