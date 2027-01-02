# Frostbite — Frostfang integration

The reusable status is implemented in `frostbite.js`, on the player object (never in save data).
Frostfang's animations and AI are separate. Frostfang (`frostfang.js`, 2027-01-02) is the first to use it; no other enemy inflicts frost.

## Tuning
| Buildup | Gameplay |
| --- | --- |
| 0–24.99 | Meter only |
| 25 | Blue ice particles, chilled cue |
| 50 | Walk/run/ordinary attack movement at 65% speed |
| 75 | Dodge travels 55% of normal distance; timing and i-frames unchanged |
| 100 | 1.5 s freeze, interrupts slash/rush, cancels dodge and charge, movement and action inputs disabled |

Buildup decays by 10 points/second after 3 seconds without ice contact. Thaw resets the meter to zero and prevents additional buildup for 1.75 seconds, without granting damage immunity. Pause stops sim time. Death, purification bowls, fire rests, and playground reset clear it. Seamless room handoffs retain it. These numbers are initial balance values in `FROST.tuning`.

## Attack hooks
Use these on Frostfang's existing animation hit frames, once the attack overlaps the player:
- `FROST.melee(k, d, 15)`: normal melee with 15 buildup only if HP is lost. Native parry, shield, dodge, invulnerability still work.
- `FROST.contact(k, 36 * dt)`: non-damaging Arctic Breath, e.g. 36 buildup per second in cone; do distance, angle, line-of-sight and attack-active checks first. Pass simulation delta, not milliseconds. Dodge, shield and invulnerability block buildup. No damage is inflicted by this call.
- `FROST.shard(d, k, {frost:100, speed:410, life:2.4, damage:true})`: one native icy projectile, normal hit/parry and damage, full freeze on contact unless defended. For a softer projectile use frost:35, or damage:false for a status-only projectile. Spawn once at the correct animation frame, not every frame.
- `FROST.damage(k, source, 25)`: normal damage and buildup on confirmed unblocked hit, for non-melee attacks. Pass a source with x,y,vx,vy,stun.
- `FROST.apply(k, amount)`: low-level status only; call only after verifying a hit independently. It does not itself check parry, dodge, invulnerability or shield.
- `FROST.level(k)` and `FROST.frozen(k)` for animation/AI reads. `FROST.clear(k)` for a true reset, not for movement or room rebases.

The ice clone can use its own 10–15 point melee contact. Avoid duplicate hits from the same animation; the hit list belongs to the attack. No new sprite art is required for the status HUD, particles, crystal overlay or projectile. Claude may add artist-authored animations independently.

## Test
Open `?try=stair,1778,960&playground` (no story save). In the Player section use Frostbite test: +25%, Freeze, or Clear frost. Hide the panel to move; freeze button resumes automatically. The simulation pauses while the panel is open. The regular Reset button also clears status.
