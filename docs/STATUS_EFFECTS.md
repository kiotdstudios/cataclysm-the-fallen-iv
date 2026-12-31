# Poison and Burn — reusable player status effects

`status_effects.js` adds two independent ailments alongside Frostbite. No sprites or existing enemy AI were replaced. Claude can connect the effects to new enemy animation hit frames.

## Balance defaults

| Buildup | Poison | Burn |
| --- | --- | --- |
| 1–24% | Green segmented meter | Orange segmented meter |
| 25% | Green venom particles | Orange embers |
| 50% | Stamina regeneration at 75% | More frequent embers |
| 75% | Stamina regeneration at 50%, denser particles | Stronger ember warning |
| 100% | Poisoned for 8 seconds; one heart lost every 4s | Burning for 3 seconds; one heart lost every 1.5s |

Both deal two hearts total if left untreated, once triggered. Damage is periodic, can kill, and does not cause knockback, hitstop or attack interruption (unless lethal). Once afflicted, damage bypasses defensive invulnerability and shields: defenses prevent application rather than the ongoing ailment.

After 3s without contact, buildup decays at 10 points/s (poison) or 15 points/s (burn). Active effects cannot be refreshed. Both grant 1.5s of buildup resistance when the effect ends. A successful dodge clears 25 points of pre-ignition burn; two successful dodges while burning extinguish it entirely. No effect is removed by mere attempted dodge input. The statuses can coexist, including with Frostbite. Death, bowl/fire rests and Playground reset clear both; normal seamless region transitions retain them. Timers use simulation time. Fish heal normally without curing either status.

## Attack integration

Use the current player object `k`, attacker `d`, and the simulation delta `dt`. Trigger on confirmed overlap at the appropriate animation hit frame (do not call melee each frame).
- `AILMENTS.melee(k,d,"poison",25)`: normal enemy melee and buildup only after heart loss.
- `AILMENTS.contact(k,"burn",40*dt)`: status-only exposure, e.g. flame cone or hazardous pool; caller checks distance, active attack and line of sight. Defenses prevent buildup.
- `AILMENTS.damage(k,source,"burn",35)`: normal enemy damage plus buildup on an undefended hit. Source requires x, y, vx, vy and stun.
- `AILMENTS.projectile(d,k,"poison",{amount:35,speed:380,life:2.4,damage:true})`: native enemy projectile with buildup; standard parry and collisions. Set damage:false for buildup only. Use once per projectile launch.
- `AILMENTS.apply(k,"poison",amount)`: low-level direct buildup, bypasses defense checks; for independently verified contacts or debugging only.
- `AILMENTS.level(k,kind)`, `AILMENTS.active(k,kind)`, `AILMENTS.clear(k,kind)` (omit kind to clear both). Kinds: "poison", "burn".

No current enemy automatically applies these new statuses; the effect hooks are ready for the upcoming enemy animations. Existing fire attacks are unchanged on purpose.

## Test

Open `?try=stair,1778,960&playground`. In Player, select +25%, Poison now / Ignite, or Clear for each status. Hide the panel for time to resume. Toggle off Can't die if testing lethal damage. Use ample hearts to watch both ticks. Test two dodges during Burn to extinguish. Automated regression: `node tests/status_effects.test.cjs`, `node tests/frostbite.test.cjs`.
