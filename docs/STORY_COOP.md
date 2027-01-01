# Local Story co-op

- Start or continue Story with Player 1's chosen input device. Shadow is always Player 1; a pad that didn't start the story is available for Player 2.
- During ordinary gameplay (after waking, not during a scene, introductory duel lesson, or menu), press **Options / Start on the second controller**. Use left/right on the stick or D-pad and Cross/A to pick Mochi, Biscuit, or Cloud. Circle/B or Options cancels.
- Press Options/Start again on Player 2 to leave. Player 1's Options still pauses. Rejoining during the same session retains guest wounds, stamina, downed state and ailments, even if the guest changes cat. A disconnected guest is removed after one second; connect and join again.
- Both have independent health, stamina, inventory use (shared fish supply, D-pad down heals the controller's own cat), attacks, dodge, frostbite, poison and burn. Guest uses Shadow's unlocked technique level and maximum heart progression. Only Player 1 drives dialogue, market transactions, doors and checkpoints.
- Stay within 70 world pixels of a downed partner for 2 simulation seconds to revive them with up to two hearts. If both are down, the story's existing respawn runs, restoring both at the checkpoint. Resting heals both.
- Normal enemies and bosses have 1.5x health for two players, keeping current HP percentage when joining/leaving; fixed-life witches and puppets remain unchanged. Existing enemy damage and other balance settings stay the same.
- Shared camera follows the midpoint and zooms out as needed. At about 490 world pixels of separation (900 during a fight, while any enemy is awake or an ambush is on), Player 2 is placed near Shadow on valid ground. A downed cat is never moved: Player 2 stays where he fell so Shadow can walk over and revive him, and nobody is pulled while Shadow is down. Shadow leads room/road transitions; seamless road rebases preserve the guest's world position where the destination is walkable. Guest may regroup during scripted scenes and at doors.
- Local only. Guest character/state is session-only, not in the save. Online Swarm remains separate.

## Regression tests
`node tests/story_coop.test.cjs` exercises simulated controller events, character selection, joining and leaving, HP scaling, camera and collision, health/state preservation, rest, and controller disconnect. Physical controller/console playtesting is recommended to validate controller mapping and UI on actual hardware.
