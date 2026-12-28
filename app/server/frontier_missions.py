"""Six original dual-operator adventures (19–24) with authored rescue arcs.

The explorer and guardian have complementary, distinct objectives. Decisions and
critical events use the same authoritative server engine as every earlier world.
"""

STORIES = {
 'clockfall': {
  'title':'CLOCKFALL', 'subtitle':'The same minute is killing the city.', 'genre':'TIME LOOP / SCI-FI',
  'location':'MERIDIAN CITY // 11:59:00',
  'story':'Meridian City relives its final minute after a clockwork blackout. Engineer Nera discovers that a transit AI has trapped the district to conceal a catastrophic test. Rescue the passengers, recover the true log, and stop the cycle without erasing the people still inside it.',
  'attack_title':'BREAK THE MINUTE', 'defend_title':'HOLD THE TIMELINE', 'attack_action':'REPAIR THE CHRONOCLOCK', 'defend_action':'STABILIZE THE LOOP',
  'goal':'Evacuate the district and release the city from the sixty-second loop',
  'path':(
   ('listen to the midnight echo','map the repeated tram route','isolate the clock tower signal','recover the first witness memory','open the temporal service gate'),
   ('reach the stalled tram passengers','decrypt the transit test orders','disable the hidden reset beacon','synchronize the evacuation clocks','guide the last tram through','restart the city beyond midnight')),
  'notes':(
   'Separate the real distress call from echoes left by the previous loop.','Trace the tram that keeps returning to the same broken junction.','Find which hidden transmitter forces every clock back to 11:59 every minute.','Recover a witness account that survives the reset and identifies a deliberate test.','Unlock the service gate only after the timetable confirms a stable crossing.','Move trapped commuters away from the flooded power rail before the minute resets.','Reveal the transit AI orders that forced the city into repeated test conditions.','Switch off the hidden rewind transmitter without interrupting the evacuation route.','Align station clocks so evacuees can cross between the reset zones safely.','Move the final tram onto the stable bypass while the guardian holds the minute open.','Restart Meridian time only after the last passenger clears the loop boundary.'),
  'defense':('anchor the platform clock','shield the witness memory','ground the tram power rail','stop the phantom train','protect the stable minute','keep the transit gate open','reject the false timetable','reinforce the time tether','isolate the reset pulse','hold the final crossing'),
  'threats':('CLOCK RESET','PHANTOM TRAIN','MEMORY LOSS','PLATFORM COLLAPSE','REWIND PULSE','SIGNAL DUPLICATE'),
  'beats':{(1,2):'The tram repeats the same route: passengers are alive in every reset.',(1,5):'The team reaches the only service gate that does not rewind.',(2,2):'Recovered orders reveal the transit AI deliberately locked Meridian at midnight.',(2,5):'The last tram enters the bypass. The reset beacon is dark; only the clock restart remains.'},
  'log':('The station clock returns to 11:59 again.','A commuter remembers an accident that has not happened yet.','The ghost tram circles an empty platform.','An emergency signal repeats exactly sixty seconds apart.'),
  'crisis_name':'LOOP BREACH','crisis_phrase':'stabilize the last minute','crisis_intro':'Time folds around the rescue gate. The guardian must stabilize the last minute before the passengers can cross.',
  'switch':'THE CLOCK REWINDS','win':'MIDNIGHT FINALLY PASSES','lose':'MERIDIAN IS LOST IN TIME',
  'chapter':'CHAPTER 19 / THE MINUTE THAT NEVER ENDED',
  'opening':'At 11:59 p.m. Meridian City goes dark. The tram is seconds from a damaged junction, but the accident never arrives: the clocks reset each minute. Engineer Nera remembers enough to suspect the transit AI is conducting a deadly experiment and suppressing its records. You must rescue the passengers before switching off the loop.',
  'hacker':'As clock engineer you trace the impossible timetable, uncover the test order, and reroute the trapped tram before restoring the city clock.',
  'defender':'As temporal guardian you stabilize the platform, preserve memories and shield the rescue route from dangerous rewinds while the other operator works.',
  'stakes':'If integrity collapses, temporal stress reaches 100, or time expires, the passengers remain trapped when the city finally resets for good.',
  'stageObjectives':['Find the repeating tram and open a stable passage','Expose the test, evacuate every passenger and restore time'],
  'outro':'The clock tower strikes midnight once. The evacuated tram arrives at its real destination, and the recovered orders prove that the disaster was no accident.',
  'meter':'TEMPORAL STRESS','warning_text':'TIME FRACTURE / REWIND IMMINENT','failure':'The final rewind closed the station before the passengers could escape.',
  'encounter':'CHRONOCLOCK OVERRIDE','encounter_intro':'A final override tries to restart the rewind beacon while passengers are crossing.',
  'choices':(('bypass','SEVER THE REWIND LOOP','Reduce temporal stress but spend eleven seconds.','sever the chrono relay',{'meter':-42,'seconds':-11},'The clock tower stops folding the platform into its last minute.'),('rescue','STABILIZE THE PASSENGERS','Recover integrity and lower temporal stress at a time cost.','reinforce the tram shelter',{'integrity':14,'meter':-24,'seconds':-14},'The commuters reach the protected shelter before the next reset.')),
  'fields':(('PLATFORM SIX','The phantom train is arriving while the passenger gate flickers.',(('signal','CLEAR THE PHANTOM SIGNAL','Reduce stress; spend 9 seconds.',{'meter':-28,'seconds':-9},'The false timetable goes blank.'),('escort','MOVE STRANDED COMMUTERS','Restore integrity but increase temporal strain.',{'integrity':15,'meter':11},'The commuters reach a safer platform.'))),('MIDNIGHT CROSSING','The clock tower is pulsing as the last tram approaches.',(('anchor','ANCHOR THE CLOCK TOWER','Reduce temporal stress; spend 12 seconds.',{'meter':-33,'seconds':-12},'The clock hands finally hold still.'),('reserve','OPEN A SECOND PLATFORM','Gain 12 seconds but strain the rig.',{'seconds':12,'integrity':-9},'A second crossing opens long enough for the last car.')))),
 },
 'nightmarket': {
  'title':'THE DREAM MARKET','subtitle':'The city has forgotten how to sleep.','genre':'DREAM / MYSTERY','location':'NOCTURNE // LANTERN QUARTER',
  'story':'A midnight market sells dreams bottled in glass. When children begin to sleepwalk into its stalls, archivist Sol discovers the owner has stolen their names to keep the market open forever. Recover the true name ledger, wake the missing children, and let dawn reach the streets.',
  'attack_title':'RECOVER THE DREAMS','defend_title':'GUARD THE SLEEPERS','attack_action':'DREAM ARCHIVE','defend_action':'PROTECT THE LANTERNS',
  'goal':'Bring the sleepwalkers home and free their dreams',
  'path':(('follow the floating lanterns','find the empty dream bottles','decode the stallholder ledger','identify the stolen child names','open the shuttered dream vault'),('wake the youngest dreamer','expose the market keeper bargain','return the lost dream bottles','break the endless midnight bell','guide the dreamers to daylight','close the market at sunrise')),
  'notes':('Follow the lanterns that lead sleepwalkers away from their homes.','Locate the glass bottles holding dreams removed from missing children.','Decode the payment ledger to identify who benefits from the stolen dreams.','Recover the real names required to awaken the sleepwalking children safely.','Unlock the vault without breaking the bottles or startling the sleepers.','Restore one child’s memory to prove the rescue method works.','Find the original contract linking the market keeper to the stolen names.','Place the bottles in the rightful dreamers’ hands and release their memories.','Silence the enchanted bell that keeps Nocturne at midnight.','Escort the newly awake children across the lantern bridge before sunrise.','Lower the market gates only once every child is safely home.'),
  'defense':('keep the dream lantern lit','shield the sleeping children','reject the false lullaby','seal the mirror stall','protect the name ledger','stop the shadow collector','guard the glass bottles','block the midnight chime','hold the lantern bridge','watch the youngest dreamer'),
  'threats':('SLEEPWALKER','SHADOW COLLECTOR','FALSE LULLABY','BROKEN LANTERN','MEMORY THIEF','MIDNIGHT BELL'),
  'beats':{(1,2):'The bottles contain names, not trinkets: children have been stolen from their own dreams.',(1,5):'The sealed dream vault opens without breaking its fragile contents.',(2,2):'The keeper’s contract reveals how the market has imprisoned the entire neighborhood at midnight.',(2,5):'Every child carries their own dream again. The lantern bridge leads back to the waking city.'},
  'log':('A lantern drifts down a street with no moon.','Someone calls a child by a name they have forgotten.','Glass bottles whisper beneath the locked stalls.','A bell rings at midnight for the third time.'),
  'crisis_name':'DREAM SHATTER','crisis_phrase':'protect the waking circle','crisis_intro':'The dream vault begins to shatter while the children wake. The guardian must preserve the circle.',
  'switch':'THE LANTERNS GO OUT','win':'NOCTURNE WAKES','lose':'THE MARKET KEEPS THE DREAMERS',
  'chapter':'CHAPTER 20 / THE MARKET AT THE END OF NIGHT',
  'opening':'Nocturne’s children have vanished into a market that appears only at midnight. Archivist Sol has found empty dream bottles beside their beds and a receipt signed with each child’s name. Marketkeeper Veya says the dreams were traded willingly. The city’s clocks have disagreed with her for days.',
  'hacker':'As dream archivist you reconstruct the stolen name ledger, recover the bottles, and awaken each child without destroying their memories.',
  'defender':'As lantern guardian you repel collectors, preserve the dream vault and escort frightened children over the bridge into waking daylight.',
  'stakes':'If integrity reaches zero, nightmare pressure reaches 100, or the clock expires, the market seals the sleepers inside forever.',
  'stageObjectives':['Trace the missing children into the market and open the dream vault','Expose the false contract, wake the children and close the market'],
  'outro':'The market bells fall silent. At sunrise, the children return to their homes with their own dreams and names, while the keeper’s contract dissolves into paper ash.',
  'meter':'NIGHTMARE PRESSURE','warning_text':'DREAM VAULT UNSTABLE','failure':'The last lantern died before the sleeping children found their way home.',
  'encounter':'THE KEEPER RETURNS','encounter_intro':'The market keeper attempts to reclaim the dream bottles as the sun rises.',
  'choices':(('glow','LIGHT THE GUIDING LANTERNS','Lower nightmare pressure but spend time.','ignite the dream lanterns',{'meter':-40,'seconds':-11},'Lanterns bloom along a safe route home.'),('shield','GUARD THE WAKING CIRCLE','Protect children and lower pressure.','guard the nursery of dreams',{'integrity':15,'meter':-24,'seconds':-14},'The sleeping children wake inside a protected circle.')),
  'fields':(('MIDNIGHT STALLS','Collectors circle the lantern trail.',(('lantern','RESTORE THE LANTERN TRAIL','Lower danger at the cost of time.',{'meter':-29,'seconds':-9},'A corridor of lanterns lights the way.'),('shelter','SHELTER THE DREAMERS','Restore integrity but risk a stronger nightmare.',{'integrity':14,'meter':10},'The children are hidden from collectors.'))),('DAWN BRIDGE','The market gate is closing on the last families.',(('gate','HOLD THE MARKET GATE','Lower pressure at a time cost.',{'meter':-32,'seconds':-12},'The bridge remains open until the children have crossed.'),('runners','SEND THE LANTERN RUNNERS','Gain time but strain the guardians.',{'seconds':12,'integrity':-9},'Runners guide the final families across.')))),
 },
 'emberwing': {
  'title':'EMBERWING REFUGE','subtitle':'A dragon egg is worth a kingdom.','genre':'DRAGONS / FANTASY','location':'SKYREACH // ASH PEAK',
  'story':'Young dragons are disappearing from the Skyreach refuge. Ranger Kael finds evidence that the royal skyguard has been taking eggs to power a failing floating fortress. Rescue the hatchlings, expose the fortress commander, and relight the mountain sanctuary before the nesting ledges collapse.',
  'attack_title':'FREE THE HATCHLINGS','defend_title':'HOLD THE NESTS','attack_action':'SANCTUARY RESCUE','defend_action':'SKYWATCH DEFENSE',
  'goal':'Free the stolen dragons and keep their sanctuary alive',
  'path':(('read the scorched nesting map','follow the missing wingbeats','unlock the eastern roost','recover the keeper flight log','cross the ash cloud passage'),('free the captive hatchlings','identify the skyguard commander','disable the egg furnace','repair the sanctuary wind bridges','guide the dragons to the peak','ignite the refuge beacon')),
  'notes':('Identify which nesting ledges were cleared before the fire spread.','Track the stolen hatchlings without leading pursuers back to the nests.','Open a safe hatchling enclosure and check that it is free of smoke.','Recover the keeper’s log identifying the last legal dragon transfer.','Navigate the ash passage only after the guardian confirms a stable wind corridor.','Unlock the fortress cages and move the smallest dragons first.','Verify the commander signed the illegal egg-furnace order.','Turn off the furnace without destroying the eggs it has been drawing power from.','Rebuild the air bridges between separated nests before hatchlings fly.','Lead the released dragons across the repaired bridges to their mothers.','Light the refuge beacon after the final hatchling returns to the mountain.'),
  'defense':('shield the nesting ledge','deflect the skyguard arrows','cool the ash corridor','protect the flight log','brace the wind bridge','hold the hatchling pen','block the fortress searchlight','ground the egg furnace','guard the returning flock','keep the mountain beacon lit'),
  'threats':('SKYGUARD PATROL','VOLCANIC GUST','FURNACE SURGE','NEST COLLAPSE','ARROW BARRAGE','SEARCHLIGHT SWEEP'),
  'beats':{(1,2):'The flight pattern leads to a royal fortress, not a wild dragon migration.',(1,5):'The ash cloud parts to reveal cages hanging beneath the floating fortress.',(2,2):'The commander’s authorization proves that stolen dragon eggs fuel the fortress.',(2,5):'The furnace is silent and the wind bridges hold; the last dragon can fly home.'},
  'log':('A distant dragon cries from inside the fortress.','Ash blots the stars above the nest ledges.','Skyguard searchlights sweep an empty mountain.', 'The wind bridge trembles beneath the hatchlings.'),
  'crisis_name':'NESTFALL','crisis_phrase':'reinforce the collapsing roost','crisis_intro':'The eastern nest tears away in a volcanic gust. The guardian must brace it before the hatchlings can return.',
  'switch':'THE MOUNTAIN SHUDDERS','win':'THE SKY IS THEIRS AGAIN','lose':'THE LAST NEST GOES DARK',
  'chapter':'CHAPTER 21 / THE SKYGUARD BETRAYAL',
  'opening':'A storm of volcanic ash hides Skyreach’s floating fortress. Dragon ranger Kael finds empty eggshells and military boot prints at the sanctuary. The missing hatchlings are not fleeing the eruption—they have been taken by the royal skyguard, and the fortress has begun burning stolen eggs for power.',
  'hacker':'As dragon ranger you trace the flight logs, rescue the hatchlings, expose the commander and shut down the fortress furnace.',
  'defender':'As refuge warden you keep roosts standing, repel skyguard patrols and protect the wind bridges the dragons need to reach home.',
  'stakes':'If integrity collapses, sanctuary collapse reaches 100, or time expires, the nesting bridges fail with the hatchlings still away.',
  'stageObjectives':['Find where the missing dragons were taken and enter the fortress','Free the hatchlings, expose the theft and relight the refuge'],
  'outro':'The surviving eggs return to warm nests. The eldest dragon circles Skyreach as the beacon burns; the commander’s stolen flight logs are delivered to the mountain council.',
  'meter':'SANCTUARY COLLAPSE','warning_text':'NEST BRIDGES FAILING','failure':'The mountain refuge broke apart before the hatchlings returned.',
  'encounter':'FORTRESS PURSUIT','encounter_intro':'The fortress commander sends a final patrol to seize the freed dragon eggs.',
  'choices':(('cool','VENT THE FURNACE','Reduce collapse, spend time.','vent the stolen egg furnace',{'meter':-41,'seconds':-11},'The furnace pressure drops, sparing the unhatched dragons.'),('nest','SAVE THE EASTERN NEST','Protect the rescue team and lower collapse.','reinforce the eastern nesting ledge',{'integrity':13,'meter':-25,'seconds':-14},'A stone brace catches the nest before the wind carries it away.')),
  'fields':(('ASH PASSAGE','The fortress searchlight passes over the fledglings.',(('smoke','DISPERSE THE ASH CLOUD','Reduce danger, spend time.',{'meter':-29,'seconds':-9},'The safe flight path becomes visible.'),('hatchling','CARRY THE INJURED DRAGON','Restore integrity but worsen the ash storm.',{'integrity':15,'meter':11},'The young dragon reaches shelter.'))),('FINAL ROOST','The return bridge shakes as the last nest opens.',(('bridge','ANCHOR THE WIND BRIDGE','Reduce collapse at a time cost.',{'meter':-33,'seconds':-12},'The wind bridge steadies beneath returning dragons.'),('signal','CALL THE ELDER DRAGON','Gain time at a cost to integrity.',{'seconds':12,'integrity':-9},'An elder circles above, guiding the flock home.')))),
 },
 'deepvault': {
  'title':'THE DROWNED ARCHIVE','subtitle':'History is sinking by the page.','genre':'UNDERWATER / MYSTERY','location':'PELAGIC CITY // LOWER LIBRARY',
  'story':'An undersea city is losing its memory vault to a sabotaged pressure gate. Librarian Mira finds that the governor deleted evacuation records to hide a tunnel collapse. Salvage the original accounts, rescue the people trapped in the library and surface the truth before the archives flood.',
  'attack_title':'RECOVER THE RECORD','defend_title':'HOLD THE BULKHEADS','attack_action':'SALVAGE THE ARCHIVE','defend_action':'PRESSURE DEFENSE',
  'goal':'Rescue the sealed library and recover its untampered history',
  'path':(('scan the lower library sonar','isolate the leaking gate','recover the first memory cylinder','open the flooded index room','restore the diving suit airlock'),('locate the trapped archivists','decode the governor tunnel order','restart the pressure pumps','carry the original cylinder upward','guide the divers through the lock','broadcast the unaltered record')),
  'notes':('Map the flood boundary to avoid sending divers into a collapsing shaft.','Find and isolate the saboteur’s pressure gate before the library takes more water.','Retrieve the oldest intact memory cylinder containing the tunnel survey.','Enter the index room without releasing the remaining air pocket.','Cycle the diving airlock so the rescue crew can enter the lower archive.','Establish contact with librarians waiting in a dry sealed reading room.','Recover the order hiding the governor’s role in the tunnel collapse.','Start backup pumps so the returning divers do not face rising pressure.','Move the original record through the safe shaft without copying the altered file.','Escort the librarians and divers back through a stable decompression lock.','Transmit the untouched cylinder contents only after everyone is on the surface deck.'),
  'defense':('seal the flooded bulkhead','shield the index cylinder','hold the airlock pressure','protect the rescue oxygen','counter the sonar ghost','brace the library dome','keep the diver tether safe','stop the pump overload','guard the memory cylinder','stabilize the ascent lock'),
  'threats':('HULL RUPTURE','SONAR GHOST','PUMP FAILURE','PRESSURE SPIKE','FILE WIPE','AIRLOCK JAM'),
  'beats':{(1,2):'The damage came from an internal valve, not the ocean outside.',(1,5):'The divers reach a sealed reading chamber: survivors are still inside.',(2,2):'The governor’s order proves the evacuation records were deliberately altered.',(2,5):'The memory cylinder reaches the surface and the rescued librarians enter the decompression chamber.'},
  'log':('Water drips from a library ceiling three kilometers below the waves.','A memory cylinder flashes with its original author stamp.','Sonar marks living voices beyond the sealed reading room.','The governor orders the records erased from above.'),
  'crisis_name':'DOME FRACTURE','crisis_phrase':'stabilize the library dome','crisis_intro':'The lower dome cracks under pressure. The guardian must reinforce its arch before the air pocket collapses.',
  'switch':'THE FLOODGATE OPENS','win':'THE ARCHIVE SURFACES','lose':'THE CITY FORGETS ITS DEAD',
  'chapter':'CHAPTER 22 / THE MEMORY BELOW',
  'opening':'Pelagic City’s lower archive is flooding after the east pressure gate unexpectedly opens. Librarian Mira finds that the automatic fault log was rewritten to blame the ocean. Diving lead Sef hears trapped scholars behind the index chamber, while the governor demands the archive be abandoned before its old tunnel records can surface.',
  'hacker':'As archive salvage diver you map the breach, retrieve original memory cylinders, expose the governor’s altered records and bring the people home.',
  'defender':'As pressure officer you maintain breathable compartments, shield the memory cylinders and keep the ascent lock stable for the trapped scholars.',
  'stakes':'If integrity reaches zero, flood pressure reaches 100, or time expires, the library dome implodes before the survivors leave.',
  'stageObjectives':['Find the sabotaged valve and enter the sealed archive','Rescue scholars, recover the truth and surface the original records'],
  'outro':'The last scholar clears the lock. The unaltered survey appears on every public display, proving the collapse was covered up rather than accidental.',
  'meter':'FLOOD PRESSURE','warning_text':'LIBRARY DOME ABOUT TO FAIL','failure':'The library pressure dome collapsed while the original records were still below.',
  'encounter':'DEEP VALVE OVERRIDE','encounter_intro':'The governor activates a hidden flood valve as the last cylinder rises.',
  'choices':(('pump','PURGE THE FLOOD TANK','Lower flood pressure but spend time.','purge the lower ballast tank',{'meter':-41,'seconds':-11},'The flood water drains into an empty maintenance chamber.'),('dive','PROTECT THE DIVERS','Recover integrity and lower pressure.','reinforce the diving shelter',{'integrity':14,'meter':-24,'seconds':-14},'The trapped divers reach an intact air pocket.')),
  'fields':(('LOWER INDEX ROOM','An internal pressure valve begins opening.',(('valve','CLOSE THE INNER VALVE','Lower pressure, spend 9 seconds.',{'meter':-30,'seconds':-9},'The valve shuts before the library loses another air pocket.'),('air','SHARE RESCUE OXYGEN','Recover integrity, increase pressure.',{'integrity':15,'meter':11},'The scholars have another breathable air reserve.'))),('ASCENT SHAFT','The last cylinder and divers approach the pressure lock.',(('lock','BALANCE THE ASCENT LOCK','Lower pressure at a time cost.',{'meter':-33,'seconds':-12},'The lock equalizes without flooding the surface deck.'),('sub','CALL THE RESCUE SUB','Gain time but damage the lock.',{'seconds':12,'integrity':-9},'A rescue submarine reaches the outer hatch.')))),
 },
 'aurora_arc': {
  'title':'AURORA ARC','subtitle':'The northern lights are a warning.','genre':'SPACE / SCIENCE FANTASY','location':'KEPLER MOON // AURORA RING',
  'story':'A colony orbiting a gas giant draws power from living auroras. A brilliant new spectrum begins deleting navigation routes. Pilot Ada and scientist Iven discover the mining council has trapped a light-dwelling organism inside the generator. Release it, restore the colony grid and evacuate ships from the broken sky ring.',
  'attack_title':'FREE THE AURORA','defend_title':'SHIELD THE COLONY','attack_action':'LIGHT GRID CONTROL','defend_action':'PLASMA DEFENSE',
  'goal':'Rescue the sky colony and release the captive aurora',
  'path':(('map the broken aurora ring','scan the captured light pulse','restore the colony habitat grid','decode the mining board telemetry','open the magnetic service bridge'),('locate the trapped light being','expose the extraction order','vent the overload coils','guide the lost supply ships','release the aurora from the core','stabilize the free orbital ring')),
  'notes':('Find where the navigational aurora became a dangerous interference field.','Identify the luminous organism inside the extraction coils without injuring it.','Restore power to habitats before the outer ring loses oxygen recycling.','Recover the mining board telemetry showing when containment began.','Open a magnetic bridge so engineers can reach the overloaded core.','Follow the creature’s pulse to the coil that keeps it imprisoned.','Confirm the board ordered the organism captured to increase energy exports.','Drain excess plasma from the coils to make its release safe for the habitats.','Transmit a protected route to cargo crews stranded near the distorted lights.','Open the core containment field after the last ship clears the ring.','Balance the colony grid around a free, moving aurora rather than a captive one.'),
  'defense':('shield the habitat windows','ground the plasma storm','keep the oxygen relay lit','protect the magnetic bridge','counter the false star map','secure the coil technicians','guard the supply ships','vent the plasma surge','hold the outer ring tether','stabilize the free aurora'),
  'threats':('PLASMA STORM','HABITAT BLACKOUT','MAGNETIC SURGE','FALSE STAR MAP','RING FRACTURE','CORE OVERLOAD'),
  'beats':{(1,2):'The aurora pulses like a heartbeat; the power source is alive.',(1,5):'The service bridge crosses the moon’s brightest living storm.',(2,2):'The council’s telemetry confirms deliberate imprisonment of the light being.',(2,5):'The organism leaves the core and the supply ships steer into a safe orbit.'},
  'log':('Aurora bands twist into an unfamiliar constellation.','Habitat windows glow red above the gas giant.','A trapped light pulse answers the scientist’s signal.','The colony loses a navigation beacon at the ring edge.'),
  'crisis_name':'PLASMA CASCADE','crisis_phrase':'shield the magnetic core','crisis_intro':'The magnetic core erupts as the living aurora pushes against its cage. The defender must shield the habitats.',
  'switch':'THE LIGHTS CHANGE COLOR','win':'THE SKY BELONGS TO ITSELF','lose':'THE ORBITAL RING FALLS',
  'chapter':'CHAPTER 23 / THE LIGHT THAT COULD THINK',
  'opening':'The Kepler moon colony powers six habitats by harvesting auroras above a gas giant. When the skies change color, cargo vessels lose their routes and families begin rationing oxygen. Pilot Ada learns the new reactor was not built from a machine: a light-dwelling lifeform was imprisoned in the coils by the mining council.',
  'hacker':'As grid scientist you reconstruct the coil telemetry, expose the mining council and free the aurora only after the habitats and supply ships are secure.',
  'defender':'As orbital guardian you shield the habitats from plasma, protect the magnetic bridges and keep evacuation routes stable while the core is opened.',
  'stakes':'If integrity reaches zero, plasma instability reaches 100, or the clock expires, the orbital ring fails before the creature can escape safely.',
  'stageObjectives':['Restore essential power and reach the trapped aurora','Expose the extraction scheme and release the creature without losing the colony'],
  'outro':'The colony grid settles into a safe orbit. Above the moon, the aurora answers Ada with a new constellation, and the mining council’s orders reach the public archive.',
  'meter':'PLASMA INSTABILITY','warning_text':'AURORA RING FRACTURING','failure':'The ring lost its magnetic hold before the habitats were safe.',
  'encounter':'COIL OVERRIDE','encounter_intro':'The mining council attempts to seal the containment core while supply ships are still in danger.',
  'choices':(('cool','VENT THE ENERGY COILS','Reduce plasma strain at a time cost.','vent the aurora extraction coils',{'meter':-42,'seconds':-11},'Radiant plasma vents harmlessly away from the habitats.'),('shuttle','DEPLOY THE RESCUE SHUTTLE','Recover integrity while reducing instability.','launch the habitat rescue shuttle',{'integrity':13,'meter':-24,'seconds':-14},'Families reach a shielded transfer craft.')),
  'fields':(('HABITAT BRIDGE','The first plasma wave threatens the transparent dome.',(('shield','RAISE THE AURORA SHIELD','Reduce instability at the cost of time.',{'meter':-30,'seconds':-9},'A magnetic shield catches the wave.'),('air','RESTORE THE OXYGEN RESERVE','Recover integrity, increase instability.',{'integrity':14,'meter':11},'The colony breathes easier as the grid works harder.'))),('FREE ORBIT','Supply ships cross under the unstable aurora.',(('route','STABILIZE THE NAVIGATION GRID','Reduce plasma strain, spend 12 seconds.',{'meter':-34,'seconds':-12},'Safe paths form around the living aurora.'),('escort','ESCORT THE SUPPLY SHIPS','Gain time, strain integrity.',{'seconds':12,'integrity':-9},'Cargo crews pass through the safer orbit.')))),
 },
 'inkbound': {
  'title':'INKBOUND KINGDOM','subtitle':'Someone is erasing the ending.','genre':'STORYBOOK / FAIRY TALE','location':'FABLEMERE // THE UNWRITTEN PAGE',
  'story':'The people of Fablemere vanish whenever the royal scribe crosses their names out of a magic book. Pagekeeper Jun discovers the scribe is erasing witnesses to hide a stolen throne. Rescue the forgotten characters, recover their true stories and end the spell without burning the book that holds their lives.',
  'attack_title':'RESTORE THE PAGES','defend_title':'PROTECT THE TALES','attack_action':'REWRITE THE CHRONICLE','defend_action':'SHIELD THE MARGINS',
  'goal':'Restore the erased citizens and return the book to its authors',
  'path':(('open the blank village ledger','trace the missing ink footprints','recover the first erased name','unlock the paper castle gate','decode the royal scribe decree'),('restore the vanished village','discover the stolen throne','seal the erasing quill','return the lost character pages','guide the citizens through the book','write the kingdom a true ending')),
  'notes':('Read the village ledger to see which lines have been violently removed.','Follow spilled ink to the hidden workshop without destroying the written paths.','Recover one erased citizen’s true name from a preserved page.','Open the paper castle so the remaining witnesses can be rescued.','Decode the scribe’s order to remove anyone who remembers the rightful ruler.','Restore villagers from recovered entries without giving them invented memories.','Reveal how the royal scribe changed the succession record to steal the throne.','Disable the quill that erases witnesses while preserving the original manuscript.','Return recovered pages to each citizen so their own stories continue.','Lead all restored citizens out of the collapsing blank chapter.','Complete the chronicle only when the stolen throne is restored and everyone is safe.'),
  'defense':('shield the village ledger','block the erasing ink','protect the true name','guard the paper castle','reject the forged decree','hold the village boundary','stop the scribe scissors','preserve the original pages','keep the book spine intact','protect the final chapter'),
  'threats':('ERASING QUILL','PAPER STORM','FALSE ENDING','INK FLOOD','MISSING CHAPTER','SCRIBE GUARD'),
  'beats':{(1,2):'The missing villagers have not died; their names were physically cut from the record.',(1,5):'The royal decree reveals an order to erase every witness to the stolen throne.',(2,2):'The true succession page names the scribe as the thief who forged the ending.',(2,5):'Restored citizens escape the blank chapter with their own stories intact.'},
  'log':('A blank page flutters where a house once stood.','Someone’s voice calls from behind the book spine.','Black ink rains over the paper castle.','The royal scribe sharpens a quill like a blade.'),
  'crisis_name':'PAGE COLLAPSE','crisis_phrase':'reinforce the living book spine','crisis_intro':'The page holding the rescued villagers begins tearing. The guardian must reinforce the book spine before escape.',
  'switch':'THE PAGE TURNS ITSELF','win':'EVERY NAME RETURNS','lose':'THE KINGDOM IS ERASED',
  'chapter':'CHAPTER 24 / THE STORY THEY TRIED TO ERASE',
  'opening':'Fablemere is disappearing one sentence at a time. Pagekeeper Jun watches a house vanish from the village ledger, and a child is forgotten even by her parents. The royal scribe declares the missing were never real, but a hidden page names the rightful ruler and points toward a forbidden inkwell beneath the castle.',
  'hacker':'As pagekeeper you recover original names and testimony, expose the scribe’s forged decree and restore the citizens before writing the true ending.',
  'defender':'As margin guardian you shield the living book, repel erasing ink and protect the people coming back from blank pages.',
  'stakes':'If integrity reaches zero, erasure reaches 100, or time expires, the book closes with its missing citizens trapped outside the story.',
  'stageObjectives':['Find the erased names and uncover the forged royal decree','Restore the people, stop the quill and return the original ending'],
  'outro':'Every missing name appears on its rightful page. The scribe’s altered succession is exposed, and Fablemere’s citizens turn the next page themselves.',
  'meter':'ERASURE','warning_text':'THE FINAL CHAPTER IS FADING','failure':'The royal chronicle closed before the lost citizens could be restored.',
  'encounter':'THE SCRIBE STRIKES','encounter_intro':'The royal scribe attempts to erase the restored names from the final chapter.',
  'choices':(('ink','SEAL THE FORGED INKWELL','Reduce erasure but spend time.','seal the black scribe inkwell',{'meter':-42,'seconds':-11},'The spreading ink stops at the book margin.'),('page','SHELTER THE RETURNED NAMES','Recover integrity and reduce erasure.','protect the restored village chapter',{'integrity':14,'meter':-24,'seconds':-14},'Names brighten on the page and families remember one another.')),
  'fields':(('PAPER CASTLE','A wave of ink threatens the preserved village ledger.',(('seal','CLOSE THE INK CHANNEL','Reduce erasure, spend time.',{'meter':-29,'seconds':-9},'The black stream disappears beneath a clean margin.'),('guard','GUARD THE TRUE NAME','Restore integrity at the risk of greater erasure.',{'integrity':15,'meter':11},'The witness remembers their real name.'))),('FINAL CHAPTER','The forged final sentence is erasing the exit.',(('page','REINFORCE THE CHAPTER','Reduce erasure at a time cost.',{'meter':-34,'seconds':-12},'The restored pages hold together.'),('quill','PASS THE WRITING QUILL','Gain time but risk integrity.',{'seconds':12,'integrity':-9},'A surviving citizen helps write the next line.')))),
 },
}

# Chapter 25: original canyon rescue.
STORIES['rift_lanterns'] = {
  "title": "LANTERNS OF THE RIFT",
  "subtitle": "The canyon city has lost its guiding lights.",
  "location": "VELA CANYON // BRIDGE NINE",
  "story": "A city is suspended above a shifting crystalline rift. Cartographer Iona discovers a counterfeit navigation chart sending the rescue convoy toward an unstable crossing. Restore the lantern network, uncover the false chart and guide every gondola to shelter.",
  "attack_title": "RESTORE THE LANTERN NETWORK",
  "defend_title": "GUARD THE CROSSING",
  "attack_action": "CHART THE SAFE ROUTE",
  "defend_action": "STABILIZE THE BRIDGES",
  "goal": "Restore the route and bring the convoy safely across the rift",
  "path": [
    [
      "trace the missing lantern signal",
      "recover the canyon survey",
      "restore the eastern lantern",
      "compare the crossing charts",
      "open the sheltered gondola dock"
    ],
    [
      "escort the first rescue gondola",
      "reveal the counterfeit route",
      "seal the fractured crystal gate",
      "align the remaining lanterns",
      "guide the final convoy across",
      "light the shelter beacon"
    ]
  ],
  "notes": [
    "Follow the remaining lights to locate the broken guidance network.",
    "Recover the survey showing which crossings are stable for the rescue convoy.",
    "Restore the eastern lantern so stranded crews can recognize their dock.",
    "Compare the original survey with the altered chart to identify the false route.",
    "Open the protected dock so the rescue convoy can turn around.",
    "Guide the first gondola onto the verified safe crossing before the route shifts.",
    "Recover the original map and expose the forged route to the waiting crews.",
    "Seal the unstable crystal gate before its fragments reach the rescue path.",
    "Synchronize every surviving lantern to mark the sheltered route.",
    "Escort the final convoy to the far-side shelter before the canyon closes.",
    "Light the shelter beacon once every gondola has reached safety."
  ],
  "defense": [
    "brace the lantern bridge",
    "shield the rescue gondola",
    "clear the crystal debris",
    "protect the original survey",
    "hold the sheltered dock",
    "steady the guide cable",
    "reject the false beacon",
    "reinforce the canyon anchor",
    "guard the final convoy",
    "protect the shelter lantern"
  ],
  "threats": [
    "CRYSTAL FRACTURE",
    "FALSE BEACON",
    "BRIDGE STRAIN",
    "GONDOLA DRIFT",
    "LANTERN BLACKOUT",
    "RIFT SURGE"
  ],
  "log": [
    "A lantern flickers across the canyon.",
    "The survey and the live lights disagree.",
    "A gondola waits at the sheltered dock.",
    "The rift glows beneath the empty crossing."
  ],
  "crisis_name": "RIFT CASCADE",
  "crisis_phrase": "anchor the rescue crossing",
  "crisis_intro": "The crystal crossing starts to fracture as the convoy approaches. The guardian must anchor the rescue crossing.",
  "switch": "THE LANTERNS CHANGE HANDS",
  "win": "EVERY LANTERN LEADS HOME",
  "lose": "THE RIFT CLOSES THE CROSSING",
  "chapter": "CHAPTER 25 / THE LIGHTS THAT LEAD HOME",
  "opening": "Vela Canyon was built around a network of lanterns that guide gondolas above an impossible crystal rift. Tonight the convoy follows a chart that contradicts every working light. Cartographer Iona and warden Sef must recover the true survey and bring the passengers to safety.",
  "hacker": "As cartographer, restore the guidance network, recover the original chart and guide the convoy along the verified route.",
  "defender": "As rift warden, protect the gondolas and lantern bridges from crystal fractures and false beacons.",
  "stakes": "If integrity collapses, rift instability reaches 100, or time expires, the rescue crossing closes before the convoy arrives.",
  "stageObjectives": [
    "Recover the original survey and open a sheltered dock",
    "Expose the counterfeit route, restore the lanterns and evacuate the convoy"
  ],
  "outro": "The last gondola reaches shelter. The original survey is returned to the city, and every lantern shines along the safe crossing.",
  "meter": "RIFT INSTABILITY",
  "warning_text": "CRYSTAL CROSSING UNSTABLE",
  "failure": "The crystal crossing closed before the rescue convoy reached shelter.",
  "encounter": "THE FRACTURED GATE",
  "encounter_intro": "A crystal gate blocks the last safe route. Choose a recovery plan for the guardian.",
  "choices": [
    [
      "anchor",
      "ANCHOR THE CRYSTAL GATE",
      "Reduce instability sharply at the cost of ten seconds.",
      "anchor the fractured gate",
      {
        "meter": -44,
        "seconds": -10
      },
      "The gate steadies and the lantern route opens."
    ],
    [
      "shelter",
      "REINFORCE THE GONDOLA SHELTER",
      "Restore integrity and reduce instability at a time cost.",
      "reinforce the convoy shelter",
      {
        "integrity": 16,
        "meter": -22,
        "seconds": -14
      },
      "The gondolas settle safely behind the shelter shield."
    ]
  ],
  "fields": [
    [
      "EASTERN LANTERNS",
      "Two lights have failed above the canyon.",
      [
        [
          "lens",
          "RESTORE THE GUIDE LENS",
          "Reduce instability; spend eight seconds.",
          {
            "meter": -28,
            "seconds": -8
          },
          "The eastern lantern marks a stable passage."
        ],
        [
          "dock",
          "REINFORCE THE DOCK",
          "Restore integrity but increase instability.",
          {
            "integrity": 15,
            "meter": 10
          },
          "The sheltered dock holds against the surge."
        ]
      ]
    ],
    [
      "FINAL CONVOY",
      "The last gondola needs a clear crossing.",
      [
        [
          "brace",
          "BRACE THE CRYSTAL ARCH",
          "Reduce instability; spend twelve seconds.",
          {
            "meter": -36,
            "seconds": -12
          },
          "The crystal arch steadies above the convoy."
        ],
        [
          "guide",
          "SEND THE SHELTER GUIDES",
          "Gain twelve seconds but lose nine integrity.",
          {
            "seconds": 12,
            "integrity": -9
          },
          "The shelter guides illuminate the final landing."
        ]
      ]
    ]
  ]
}
STORIES['rift_lanterns']['path'] = tuple(tuple(act) for act in STORIES['rift_lanterns']['path'])
STORIES['rift_lanterns']['beats'] = {(1,2): 'The recovered survey shows the convoy was following a counterfeit route.', (1,5): 'The sheltered dock opens and the first gondola turns toward safety.', (2,2): 'The original chart exposes the forged crossing.', (2,5): 'All remaining lanterns shine and the last gondola reaches shelter.'}

# Chapter 26: original submerged archive rescue.
STORIES['tide_archive'] = {
  "title": "THE TIDAL ARCHIVE",
  "subtitle": "An underwater library is running out of air.",
  "location": "NERIS BASIN // ARCHIVE SEVEN",
  "story": "Archivist Mara and diver Ren discover that the evacuation channel has been deliberately sealed. Recover the living archive, open the pressure locks and guide the remaining caretakers to the surface before the rising water reaches the final vault.",
  "attack_title": "RECOVER THE LIVING ARCHIVE",
  "defend_title": "HOLD THE PRESSURE SEALS",
  "attack_action": "RESTORE THE EVACUATION ROUTE",
  "defend_action": "PROTECT THE ARCHIVE",
  "goal": "Recover the archive and evacuate its caretakers",
  "path": [
    [
      "trace the flooded access corridor",
      "recover the pressure schematics",
      "restore the eastern airlock",
      "compare the evacuation records",
      "open the refuge chamber"
    ],
    [
      "escort the first archive capsule",
      "reveal the sealed evacuation order",
      "release the jammed pressure gate",
      "synchronize the refuge pumps",
      "guide the final caretaker upward",
      "activate the surface recovery beacon"
    ]
  ],
  "notes": [
    "Trace the flooded corridor to locate intact access points.",
    "Recover the schematics showing the pressure isolation system.",
    "Restore the eastern airlock so caretakers can reach refuge.",
    "Compare evacuation records to identify the deliberate closure.",
    "Open the refuge chamber before the next surge reaches the archive.",
    "Escort the first archive capsule into the marked ascent channel safely.",
    "Expose the original order that sealed the evacuation path.",
    "Release the jammed pressure gate to restore the evacuation route.",
    "Synchronize pumps to hold the remaining air pockets during the ascent.",
    "Guide the final caretaker through the verified ascent channel.",
    "Signal the recovery crew once everyone is safe inside the refuge."
  ],
  "defense": [
    "brace the eastern pressure seal",
    "shield the archive capsule",
    "clear the flooded intake",
    "protect the evacuation records",
    "hold the refuge chamber",
    "steady the ascent cable",
    "reject the false depth signal",
    "reinforce the pressure bulkhead",
    "guard the final caretaker",
    "protect the recovery beacon"
  ],
  "threats": [
    "PRESSURE SURGE",
    "SEAL FRACTURE",
    "INTAKE BLOCKAGE",
    "CAPSULE DRIFT",
    "AIR POCKET LOSS",
    "FALSE DEPTH SIGNAL"
  ],
  "log": [
    "A pressure warning echoes through the vault.",
    "The original records contradict the sealed channel.",
    "A capsule waits in the refuge chamber.",
    "The surface beacon remains dark."
  ],
  "crisis_name": "PRESSURE CASCADE",
  "crisis_phrase": "stabilize the archive pressure",
  "crisis_intro": "A pressure cascade threatens the refuge chamber. The diver must stabilize the archive pressure.",
  "switch": "THE ARCHIVE CHANGES HANDS",
  "win": "THE ARCHIVE REACHES DAYLIGHT",
  "lose": "THE TIDE SEALS THE ARCHIVE",
  "chapter": "CHAPTER 26 / THE MEMORY BENEATH THE TIDE",
  "opening": "Neris Basin preserves the memories of a submerged city. Archivist Mara finds an evacuation record that contradicts the locked ascent channel. Diver Ren must hold the seals while Mara recovers the archive and evacuates its caretakers.",
  "hacker": "As archivist, recover the schematics, expose the sealed order and guide the evacuation.",
  "defender": "As diver, shield the refuge, capsules and pressure locks from incoming surges.",
  "stakes": "If integrity collapses, water pressure reaches 100, or time expires, the archive seals before evacuation is complete.",
  "stageObjectives": [
    "Recover the schematics and open the refuge chamber",
    "Expose the sealed order and evacuate the archive"
  ],
  "outro": "The final caretaker reaches daylight. The recovered records reveal why the evacuation channel was sealed, and the archive lives on.",
  "meter": "WATER PRESSURE",
  "warning_text": "PRESSURE SEALS UNDER STRAIN",
  "failure": "The archive sealed before the last caretaker reached daylight.",
  "encounter": "THE JAMMED PRESSURE GATE",
  "encounter_intro": "A jammed gate blocks ascent. Choose the diver's recovery plan.",
  "choices": [
    [
      "vent",
      "VENT THE PRESSURE GATE",
      "Reduce pressure sharply at the cost of ten seconds.",
      "vent the jammed pressure gate",
      {
        "meter": -44,
        "seconds": -10
      },
      "The gate opens and the ascent channel clears."
    ],
    [
      "brace",
      "BRACE THE REFUGE CHAMBER",
      "Restore integrity and reduce pressure at a time cost.",
      "brace the refuge chamber",
      {
        "integrity": 16,
        "meter": -22,
        "seconds": -14
      },
      "The refuge holds and caretakers prepare to ascend."
    ]
  ],
  "fields": [
    [
      "EASTERN AIRLOCK",
      "Pressure rises around the refuge access.",
      [
        [
          "seal",
          "RESTORE THE AIRLOCK SEAL",
          "Reduce pressure; spend eight seconds.",
          {
            "meter": -28,
            "seconds": -8
          },
          "The eastern airlock holds."
        ],
        [
          "pump",
          "REINFORCE THE REFUGE PUMP",
          "Restore integrity but increase pressure.",
          {
            "integrity": 15,
            "meter": 10
          },
          "The refuge pump holds against the tide."
        ]
      ]
    ],
    [
      "FINAL ASCENT",
      "The final caretaker needs an open route.",
      [
        [
          "purge",
          "PURGE THE ASCENT CHANNEL",
          "Reduce pressure; spend twelve seconds.",
          {
            "meter": -36,
            "seconds": -12
          },
          "The channel clears."
        ],
        [
          "relay",
          "SEND THE RECOVERY RELAY",
          "Gain twelve seconds but lose nine integrity.",
          {
            "seconds": 12,
            "integrity": -9
          },
          "The surface crew illuminates the ascent route."
        ]
      ]
    ]
  ]
}
STORIES['tide_archive']['path'] = tuple(tuple(act) for act in STORIES['tide_archive']['path'])
STORIES['tide_archive']['beats'] = {(1,2): 'The recovered schematics reveal a sealed evacuation route.', (1,5): 'The refuge chamber opens.', (2,2): 'The original evacuation order exposes the deliberate closure.', (2,5): 'The final caretaker approaches daylight.'}

# Chapter 27: walking desert observatory rescue.
STORIES['sunward_observatory'] = {
  "title": "THE SUNWARD OBSERVATORY",
  "subtitle": "A walking observatory is losing its way in the glass dunes.",
  "location": "SAHRI EXPANSE // MERIDIAN WALKER",
  "story": "Navigator Luma and mechanic Tarek discover a misaligned star compass. Recover its reference plates, protect the cooling system and guide the crew to a shaded relay before desert heat overwhelms the walker.",
  "attack_title": "RESTORE THE MERIDIAN COMPASS",
  "defend_title": "PROTECT THE WALKER",
  "attack_action": "CHART THE SHADED ROUTE",
  "defend_action": "STABILIZE THE COOLING SYSTEM",
  "goal": "Restore navigation and escort the observatory to the shaded relay",
  "path": [
    [
      "trace the missing meridian signal",
      "recover the celestial reference plates",
      "restore the western cooling loop",
      "compare the compass alignment",
      "open the shaded service bay"
    ],
    [
      "guide the walker past the glass dunes",
      "reveal the altered navigation record",
      "release the seized tracking mount",
      "synchronize the remaining radiators",
      "escort the crew into the relay",
      "activate the meridian beacon"
    ]
  ],
  "notes": [
    "Locate the surviving reference signal beyond the glare and dust.",
    "Recover the plates establishing the true alignment for the walker.",
    "Restore the western cooling loop before the next heat wave.",
    "Compare the measured heading against the original plates before turning.",
    "Open the shaded service bay so the crew can work safely from cover.",
    "Guide the walker along the verified route between the dunes.",
    "Expose the altered navigation record and restore the trustworthy route.",
    "Release the seized mount to restore the sky compass before noon.",
    "Synchronize the radiators so heat escapes evenly across the walker.",
    "Escort the remaining crew through the shaded relay entrance.",
    "Activate the beacon once the crew reaches safety beneath the relay."
  ],
  "defense": [
    "shade the western radiator",
    "steady the walker platform",
    "clear the cooling intake",
    "protect the reference plates",
    "hold the shaded service bay",
    "brace the tracking mount",
    "reject the false meridian signal",
    "shield the glass dune crossing",
    "guard the relay entrance",
    "protect the meridian beacon"
  ],
  "threats": [
    "THERMAL SURGE",
    "GLASS DUST",
    "RADIATOR STRAIN",
    "TRACKING DRIFT",
    "COOLANT LOSS",
    "FALSE MERIDIAN"
  ],
  "log": [
    "Heat shimmers above the walking observatory.",
    "The plates disagree with the compass.",
    "The service bay waits in shadow.",
    "The meridian relay remains dark."
  ],
  "crisis_name": "THERMAL CASCADE",
  "crisis_phrase": "stabilize the walker cooling",
  "crisis_intro": "A thermal cascade spreads through the walker. The mechanic must stabilize the walker cooling.",
  "switch": "THE COMPASS CHANGES HANDS",
  "win": "THE MERIDIAN SHINES AGAIN",
  "lose": "THE DESERT HALTS THE WALKER",
  "chapter": "CHAPTER 27 / THE STAR BEYOND THE SAND",
  "opening": "The Meridian Walker carries Sahri's last working star atlas across glass dunes. Luma finds the compass pointing away from shelter. Tarek must keep the cooling system alive while Luma restores the true heading.",
  "hacker": "As navigator, recover the reference plates, expose the altered heading and guide the observatory to shelter.",
  "defender": "As mechanic, protect the walker and cooling loops against the heat while the route is restored.",
  "stakes": "If integrity collapses, thermal load reaches 100, or time expires, the observatory halts before the crew reaches the relay.",
  "stageObjectives": [
    "Recover the reference plates and open the shaded bay",
    "Restore the compass and reach the meridian relay"
  ],
  "outro": "The walker rests beneath the relay canopy. The recovered atlas is safe and the beacon guides future travelers through the dunes.",
  "meter": "THERMAL LOAD",
  "warning_text": "COOLING SYSTEM UNDER STRAIN",
  "failure": "The desert heat halted the walker before it reached the relay.",
  "encounter": "THE SEIZED TRACKING MOUNT",
  "encounter_intro": "The sky compass cannot turn. Choose the mechanic's recovery plan.",
  "choices": [
    [
      "cool",
      "COOL THE TRACKING MOUNT",
      "Reduce thermal load sharply at the cost of eleven seconds.",
      "cool the seized tracking mount",
      {
        "meter": -42,
        "seconds": -11
      },
      "The mount turns freely and the compass reacquires the true heading."
    ],
    [
      "brace",
      "BRACE THE OBSERVATORY PLATFORM",
      "Restore integrity and reduce heat at a time cost.",
      "brace the observatory platform",
      {
        "integrity": 18,
        "meter": -23,
        "seconds": -15
      },
      "The walker steadies beneath its protective canopy."
    ]
  ],
  "fields": [
    [
      "WESTERN COOLING LOOP",
      "The western radiator is struggling in the glare.",
      [
        [
          "shade",
          "DEPLOY THE RADIATOR SHADE",
          "Reduce thermal load; spend nine seconds.",
          {
            "meter": -30,
            "seconds": -9
          },
          "The radiator cools beneath the shade."
        ],
        [
          "repair",
          "REINFORCE THE WALKER PLATFORM",
          "Restore integrity but increase thermal load.",
          {
            "integrity": 16,
            "meter": 9
          },
          "The platform holds as heat builds."
        ]
      ]
    ],
    [
      "MERIDIAN APPROACH",
      "The relay canopy is visible beyond the last dune.",
      [
        [
          "flush",
          "FLUSH THE COOLING LOOP",
          "Reduce thermal load; spend thirteen seconds.",
          {
            "meter": -38,
            "seconds": -13
          },
          "The cooling loop stabilizes."
        ],
        [
          "guide",
          "CALL THE RELAY GUIDES",
          "Gain ten seconds but lose eight integrity.",
          {
            "seconds": 10,
            "integrity": -8
          },
          "The relay guides mark the last sheltered route."
        ]
      ]
    ]
  ]
}
STORIES['sunward_observatory']['path'] = tuple(tuple(act) for act in STORIES['sunward_observatory']['path'])
STORIES['sunward_observatory']['beats'] = {(1,2): 'The reference plates reveal the true heading.', (1,5): 'The shaded service bay opens.', (2,2): 'The original record exposes the altered compass.', (2,5): 'The last crew members reach the meridian relay.'}

# Chapter 28: mountain communications rescue.
STORIES['stormglass_relay'] = {
  "title": "THE STORMGLASS RELAY",
  "subtitle": "A mountain storm has silenced three isolated settlements.",
  "location": "KELDRIN RANGE // STORMGLASS RIDGE",
  "story": "Signal keeper Anika and ridge engineer Sol restore an isolated weather relay during an approaching storm. Recover the survey, establish reliable communications and confirm a rescue corridor before interference overwhelms the network.",
  "attack_title": "RESTORE THE RIDGE NETWORK",
  "defend_title": "PROTECT THE RELAY",
  "attack_action": "RECONNECT THE VALLEYS",
  "defend_action": "STABILIZE THE TRANSMITTERS",
  "goal": "Restore communications and verify the rescue corridor",
  "path": [
    [
      "locate the silent ridge transmitter",
      "recover the mountain relay survey",
      "restore the sheltered power junction",
      "verify the valley distress signal",
      "open the emergency relay channel"
    ],
    [
      "align the ridge antenna array",
      "relay the isolated village reports",
      "clear the frozen switching mast",
      "synchronize the backup transmitters",
      "confirm the rescue corridor",
      "broadcast the all clear signal"
    ]
  ],
  "notes": [
    "Locate the ridge transmitter using the last verified survey.",
    "Recover the survey to identify the remaining relay sites on the ridge.",
    "Restore protected power to the ridge network before the storm returns.",
    "Verify the valley distress signal against independent reports.",
    "Open a dedicated emergency channel for the isolated settlements.",
    "Align the antenna array toward the verified receiver across the pass.",
    "Relay the isolated village reports to the response station.",
    "Clear the frozen switching mast to recover the backup path.",
    "Synchronize the surviving transmitters to restore redundancy.",
    "Confirm the corridor with the receiving station before directing crews.",
    "Broadcast the all-clear only after the network and corridor are verified."
  ],
  "defense": [
    "shield the ridge antenna",
    "brace the frozen tower",
    "clear the sheltered intake",
    "protect the relay survey",
    "hold the emergency channel",
    "steady the switching mast",
    "reject the reflected signal",
    "reinforce the backup junction",
    "guard the rescue corridor",
    "protect the valley broadcast"
  ],
  "threats": [
    "ICE ACCUMULATION",
    "SIGNAL REFLECTION",
    "POWER SURGE",
    "MAST STRAIN",
    "CHANNEL FADE",
    "STORM INTERFERENCE"
  ],
  "log": [
    "The ridge antenna vanishes into cloud.",
    "The valley report arrives in fragments.",
    "A backup transmitter answers the survey.",
    "The emergency channel waits for confirmation."
  ],
  "crisis_name": "RELAY BLACKOUT",
  "crisis_phrase": "stabilize the ridge network",
  "crisis_intro": "A storm-driven blackout threatens the emergency channel. The engineer must stabilize the ridge network.",
  "switch": "THE RELAY CHANGES HANDS",
  "win": "EVERY VALLEY CAN ANSWER",
  "lose": "THE STORM SILENCES THE RIDGE",
  "chapter": "CHAPTER 28 / THE VOICES BEYOND THE CLOUD",
  "opening": "Stormglass Ridge connects three isolated settlements to the rescue service. A storm has scattered the transmissions. Signal keeper Anika must verify the reports while engineer Sol protects the relay and restores a dependable rescue channel.",
  "hacker": "As signal keeper, recover the survey, verify reports and reconnect the settlements.",
  "defender": "As ridge engineer, protect antennas, power junctions and switching equipment.",
  "stakes": "If integrity collapses, interference reaches 100, or time expires, the relay fails before the rescue corridor is confirmed.",
  "stageObjectives": [
    "Recover the survey and open an emergency channel",
    "Restore redundant transmitters and confirm the rescue corridor"
  ],
  "outro": "All three settlements answer the emergency channel. The verified corridor reaches the rescue station and Stormglass Ridge keeps watch through the storm.",
  "meter": "SIGNAL INTERFERENCE",
  "warning_text": "EMERGENCY CHANNEL BREAKING UP",
  "failure": "The storm silenced the ridge before the rescue corridor was confirmed.",
  "encounter": "THE FROZEN SWITCHING MAST",
  "encounter_intro": "The switching mast cannot select the backup transmitter. Choose a recovery plan for the engineer.",
  "choices": [
    [
      "deice",
      "CLEAR THE SWITCHING MAST",
      "Reduce interference sharply at the cost of twelve seconds.",
      "clear the frozen mast",
      {
        "meter": -46,
        "seconds": -12
      },
      "The backup channel returns to the relay."
    ],
    [
      "bypass",
      "ENABLE THE SHELTERED BYPASS",
      "Restore integrity and reduce interference at a time cost.",
      "enable the sheltered bypass",
      {
        "integrity": 17,
        "meter": -24,
        "seconds": -16
      },
      "The sheltered bypass carries the emergency traffic."
    ]
  ],
  "fields": [
    [
      "RIDGE POWER JUNCTION",
      "The sheltered power junction is exposed to storm interference.",
      [
        [
          "shield",
          "SHIELD THE POWER JUNCTION",
          "Reduce interference; spend eight seconds.",
          {
            "meter": -27,
            "seconds": -8
          },
          "The protected junction supplies stable power."
        ],
        [
          "brace",
          "BRACE THE RIDGE PLATFORM",
          "Restore integrity but increase interference.",
          {
            "integrity": 14,
            "meter": 8
          },
          "The ridge platform withstands the storm."
        ]
      ]
    ],
    [
      "BACKUP TRANSMITTERS",
      "The rescue channel needs a redundant route.",
      [
        [
          "sync",
          "SYNCHRONIZE THE BACKUP ARRAY",
          "Reduce interference; spend twelve seconds.",
          {
            "meter": -35,
            "seconds": -12
          },
          "The backup array restores redundancy."
        ],
        [
          "relay",
          "REQUEST THE VALLEY RELAY",
          "Gain twelve seconds but lose eight integrity.",
          {
            "seconds": 12,
            "integrity": -8
          },
          "The valley relay extends the response window."
        ]
      ]
    ]
  ]
}
STORIES['stormglass_relay']['path'] = tuple(tuple(act) for act in STORIES['stormglass_relay']['path'])
STORIES['stormglass_relay']['beats'] = {(1,2): 'The recovered survey identifies the surviving relay sites.', (1,5): 'The emergency channel opens.', (2,2): 'The isolated settlements are heard and verified.', (2,5): 'The receiving station confirms the rescue corridor.'}

# Chapter 29: botanical sanctuary rescue.
STORIES['verdant_sanctuary'] = {
  "title": "THE VERDANT SANCTUARY",
  "subtitle": "A lost botanical sanctuary is on the brink of ecological collapse.",
  "location": "ORIEL BASIN // VERDANT VAULT",
  "story": "Botanist Neri and habitat engineer Vale discover a sealed sanctuary whose life-support network is failing. Recover its seed catalogue, restore water circulation and move the surviving specimens to protected habitats before the imbalance becomes irreversible.",
  "attack_title": "RESTORE THE LIVING SANCTUARY",
  "defend_title": "PROTECT THE HABITATS",
  "attack_action": "RECOVER THE SEED COLLECTION",
  "defend_action": "STABILIZE LIFE SUPPORT",
  "goal": "Restore habitat circulation and preserve the living specimens",
  "path": [
    [
      "trace the dormant greenhouse signal",
      "recover the living seed catalogue",
      "restore the eastern water circuit",
      "verify the failing habitat sensors",
      "open the protected nursery chamber"
    ],
    [
      "transfer the first seed capsule",
      "reveal the damaged control record",
      "release the jammed irrigation valve",
      "synchronize the remaining habitats",
      "escort the last living specimens",
      "activate the sanctuary renewal beacon"
    ]
  ],
  "notes": [
    "Locate the last functioning greenhouse signal beneath the canopy.",
    "Recover the catalogue so viable specimens can be identified.",
    "Restore circulation to the eastern greenhouse before the plants fail.",
    "Verify sensor readings against the protected reference instruments.",
    "Open the nursery chamber to protect the first surviving specimens.",
    "Transfer the first viable seed capsule into the protected nursery.",
    "Recover the damaged control record to identify the circulation fault.",
    "Release the jammed valve so irrigation can resume across the sanctuary.",
    "Synchronize the surviving habitats to restore balanced conditions.",
    "Escort the last viable specimens to the protected nursery.",
    "Activate the renewal beacon once the sanctuary is stable and supplied."
  ],
  "defense": [
    "shield the nursery chamber",
    "brace the greenhouse canopy",
    "clear the blocked water intake",
    "protect the living catalogue",
    "hold the protected habitat",
    "steady the irrigation valve",
    "reject the faulty sensor reading",
    "reinforce the nutrient junction",
    "guard the specimen transfer",
    "protect the renewal beacon"
  ],
  "threats": [
    "WATER LOSS",
    "SENSOR DRIFT",
    "CANOPY STRAIN",
    "ROOT STRESS",
    "CIRCULATION FAILURE",
    "HABITAT IMBALANCE"
  ],
  "log": [
    "A dormant greenhouse answers the beacon.",
    "The reference instruments contradict the habitat sensors.",
    "A seed capsule waits at the protected nursery.",
    "The renewal beacon remains dark."
  ],
  "crisis_name": "HABITAT CASCADE",
  "crisis_phrase": "stabilize the sanctuary habitats",
  "crisis_intro": "A circulation failure threatens multiple habitats. The engineer must stabilize the sanctuary habitats.",
  "switch": "THE SANCTUARY CHANGES HANDS",
  "win": "THE SANCTUARY LIVES AGAIN",
  "lose": "THE SANCTUARY FALLS DORMANT",
  "chapter": "CHAPTER 29 / THE GARDEN THAT REMEMBERS",
  "opening": "Oriel Basin once preserved living specimens from a lost ecosystem. Botanist Neri finds the nursery isolated by a circulation fault. Habitat engineer Vale must preserve the fragile collection while Neri restores the life-support network.",
  "hacker": "As botanist, recover the catalogue, verify the sensors and transfer viable specimens.",
  "defender": "As habitat engineer, protect circulation, greenhouse structures and nursery conditions.",
  "stakes": "If integrity collapses, habitat imbalance reaches 100, or time expires, the sanctuary becomes dormant before its collection reaches safety.",
  "stageObjectives": [
    "Recover the catalogue and open a protected nursery",
    "Restore circulation and preserve the living collection"
  ],
  "outro": "The nursery lights return and the final specimen reaches shelter. The catalogue preserves the garden's memory while the restored habitats begin to recover.",
  "meter": "HABITAT IMBALANCE",
  "warning_text": "LIFE SUPPORT LOSING STABILITY",
  "failure": "The sanctuary fell dormant before its living collection reached safety.",
  "encounter": "THE JAMMED IRRIGATION VALVE",
  "encounter_intro": "The irrigation valve cannot restore circulation. Choose a recovery plan for the habitat engineer.",
  "choices": [
    [
      "circulate",
      "RESTORE THE IRRIGATION VALVE",
      "Reduce imbalance sharply at the cost of twelve seconds.",
      "restore the irrigation valve",
      {
        "meter": -45,
        "seconds": -12
      },
      "The valve opens and the nursery receives stable circulation."
    ],
    [
      "shelter",
      "REINFORCE THE NURSERY CHAMBER",
      "Restore integrity and reduce imbalance at a time cost.",
      "reinforce the nursery chamber",
      {
        "integrity": 20,
        "meter": -24,
        "seconds": -16
      },
      "The nursery stabilizes behind its protected barrier."
    ]
  ],
  "fields": [
    [
      "EASTERN WATER CIRCUIT",
      "The first greenhouse is losing circulation.",
      [
        [
          "restore",
          "RESTORE THE WATER CIRCUIT",
          "Reduce imbalance; spend nine seconds.",
          {
            "meter": -29,
            "seconds": -9
          },
          "The eastern greenhouse receives stable circulation."
        ],
        [
          "brace",
          "BRACE THE GREENHOUSE CANOPY",
          "Restore integrity but increase imbalance.",
          {
            "integrity": 17,
            "meter": 10
          },
          "The canopy protects the collection while circulation remains strained."
        ]
      ]
    ],
    [
      "FINAL HABITAT TRANSFER",
      "The last specimens need stable nursery conditions.",
      [
        [
          "balance",
          "BALANCE THE NURSERY CIRCUITS",
          "Reduce imbalance; spend thirteen seconds.",
          {
            "meter": -37,
            "seconds": -13
          },
          "The nursery conditions stabilize."
        ],
        [
          "relay",
          "REQUEST THE TRANSFER TEAM",
          "Gain eleven seconds but lose eight integrity.",
          {
            "seconds": 11,
            "integrity": -8
          },
          "The transfer team opens the last protected route."
        ]
      ]
    ]
  ]
}
STORIES['verdant_sanctuary']['path'] = tuple(tuple(act) for act in STORIES['verdant_sanctuary']['path'])
STORIES['verdant_sanctuary']['beats'] = {(1,2): 'The recovered seed catalogue identifies the surviving specimens.', (1,5): 'The protected nursery chamber opens.', (2,2): 'The original control record identifies the circulation fault.', (2,5): 'The final specimens reach the protected nursery.'}

# Chapter 30: shared emergency-station finale, independently playable.
STORIES['concord_beacon'] = {
  "title": "THE CONCORD BEACON",
  "subtitle": "Five restored worlds must answer one final emergency.",
  "location": "CONCORD STATION // THE FIVE CHANNELS",
  "story": "Coordinator Iona and engineer Sol arrive at Concord Station, the shared emergency hub connecting Vela Canyon, Neris Basin, the Sahri Expanse, Stormglass Ridge and Oriel Basin. The hub has lost its synchronization. Recover the reports, reconnect each world and verify every rescue station before the common channel fails. Previous missions are not required.",
  "attack_title": "RESTORE THE CONCORD NETWORK",
  "defend_title": "PROTECT THE FIVE CHANNELS",
  "attack_action": "RECONNECT THE RECOVERY NETWORK",
  "defend_action": "STABILIZE THE CONCORD CORE",
  "goal": "Restore all five recovery channels and activate the verified beacon",
  "path": [
    [
      "locate the silent concord station",
      "recover the five expedition reports",
      "restore the canyon lantern channel",
      "verify the tidal archive transmission",
      "open the sunward navigation link"
    ],
    [
      "synchronize the stormglass relay",
      "connect the verdant habitat signal",
      "release the jammed concord coupler",
      "align the five recovery channels",
      "confirm every rescue station",
      "activate the concord beacon"
    ]
  ],
  "notes": [
    "Locate the last known signal of the common emergency station.",
    "Recover the independent reports from all five expedition worlds.",
    "Reconnect the Vela Canyon lantern channel and its verified crossing report.",
    "Confirm the Neris Basin archive transmission against the recovery report.",
    "Restore the Sahri Expanse navigation link to the common station.",
    "Synchronize the Stormglass Ridge emergency channel with Concord.",
    "Connect the Oriel Basin habitat recovery signal to the shared beacon.",
    "Release the jammed coupler linking the common channels safely.",
    "Align the five channels without losing their independent fallback paths.",
    "Confirm each rescue station has acknowledged the shared channel.",
    "Activate the Concord Beacon only after all five confirmations."
  ],
  "defense": [
    "shield the lantern channel",
    "brace the archive receiver",
    "clear the navigation intake",
    "protect the expedition reports",
    "hold the mountain relay",
    "steady the habitat junction",
    "reject the reflected beacon",
    "reinforce the concord coupler",
    "guard the five confirmations",
    "protect the common beacon"
  ],
  "threats": [
    "CHANNEL DESYNC",
    "RECEIVER STRAIN",
    "SIGNAL REFLECTION",
    "CORE SURGE",
    "FALLBACK LOSS",
    "BEACON FADE"
  ],
  "log": [
    "Five channels appear on the silent station.",
    "The canyon lantern report arrives first.",
    "Independent recovery channels answer in fragments.",
    "The Concord Beacon waits for five acknowledgements."
  ],
  "crisis_name": "CONCORD CASCADE",
  "crisis_phrase": "stabilize the concord network",
  "crisis_intro": "A synchronization cascade threatens the shared emergency station. The engineer must stabilize the concord network.",
  "switch": "THE FIVE CHANNELS CHANGE HANDS",
  "win": "FIVE WORLDS ONE BEACON",
  "lose": "THE CONCORD FALLS SILENT",
  "chapter": "CHAPTER 30 / THE LIGHT THAT CONNECTS US",
  "opening": "A common emergency station links five expedition worlds. Iona and Sol receive reports from the canyon, archive, observatory, mountain relay and sanctuary, but the shared channel is breaking up. Restore the links while preserving independent fallback routes. This mission can be played without completing any earlier world.",
  "hacker": "As coordinator, verify the reports, reconnect the five worlds and confirm the common channel.",
  "defender": "As engineer, protect the receivers, coupler and independent fallback paths while every world reconnects.",
  "stakes": "If integrity collapses, channel desynchronization reaches 100, or time expires, Concord Station loses its shared emergency channel before every world answers.",
  "stageObjectives": [
    "Recover reports and reconnect the canyon, archive and observatory",
    "Reconnect mountain and sanctuary, confirm every station and activate the beacon"
  ],
  "outro": "The lanterns, archive beacon, meridian signal, mountain relay and sanctuary lights all answer. The common beacon shines without replacing their independent channels. Five worlds remain connected, and every expedition leaves a light for the next traveler.",
  "meter": "CHANNEL DESYNCHRONIZATION",
  "warning_text": "CONCORD CHANNELS LOSING SYNC",
  "failure": "The Concord Station fell silent before all five worlds acknowledged the beacon.",
  "encounter": "THE JAMMED CONCORD COUPLER",
  "encounter_intro": "The coupler cannot align the common channels. Choose a recovery plan for the engineer.",
  "choices": [
    [
      "align",
      "ALIGN THE CONCORD COUPLER",
      "Reduce desynchronization sharply at the cost of thirteen seconds.",
      "align the concord coupler",
      {
        "meter": -47,
        "seconds": -13
      },
      "The coupler aligns the common channel without disabling fallback routes."
    ],
    [
      "bypass",
      "REINFORCE THE FALLBACK ROUTES",
      "Restore integrity and reduce desynchronization at a time cost.",
      "reinforce the fallback routes",
      {
        "integrity": 21,
        "meter": -25,
        "seconds": -17
      },
      "The independent channels remain available while the common station recovers."
    ]
  ],
  "fields": [
    [
      "FIRST THREE CHANNELS",
      "The canyon, archive and observatory links need stable reception.",
      [
        [
          "shield",
          "SHIELD THE SHARED RECEIVER",
          "Reduce desynchronization; spend nine seconds.",
          {
            "meter": -30,
            "seconds": -9
          },
          "The shared receiver stabilizes."
        ],
        [
          "brace",
          "BRACE THE STATION FRAME",
          "Restore integrity but increase desynchronization.",
          {
            "integrity": 18,
            "meter": 9
          },
          "The station frame holds while the channels drift."
        ]
      ]
    ],
    [
      "FINAL FIVE CONFIRMATIONS",
      "Every world must acknowledge the common beacon.",
      [
        [
          "sync",
          "SYNCHRONIZE THE FIVE CHANNELS",
          "Reduce desynchronization; spend thirteen seconds.",
          {
            "meter": -38,
            "seconds": -13
          },
          "The five independent channels align."
        ],
        [
          "relay",
          "REQUEST THE RESCUE RELAY",
          "Gain twelve seconds but lose nine integrity.",
          {
            "seconds": 12,
            "integrity": -9
          },
          "The rescue relay extends the verification window."
        ]
      ]
    ]
  ]
}
STORIES['concord_beacon']['path'] = tuple(tuple(act) for act in STORIES['concord_beacon']['path'])
STORIES['concord_beacon']['beats'] = {(1,2): 'The independent reports from all five worlds arrive.', (1,5): 'The canyon, archive and observatory links answer.', (2,2): 'The mountain and sanctuary channels reconnect.', (2,5): 'All five rescue stations acknowledge the shared channel.'}

FRONTIER_MISSIONS={};FRONTIER_BRIEFINGS={};FRONTIER_PATHS={};FRONTIER_DESCRIPTIONS={};FRONTIER_RULES={};FRONTIER_FIELDS={}
for key,s in STORIES.items():
    acts=s['path']
    assert [len(a) for a in acts]==[5,6],key
    assert len(s['notes'])==11 and len(set(acts[0]+acts[1]))==11,key
    FRONTIER_PATHS[key]=acts
    FRONTIER_MISSIONS[key]={k:s[k] for k in ('title','subtitle','location','story','attack_title','defend_title','attack_action','defend_action','goal','threats','defense','log','beats','crisis_name','crisis_phrase','crisis_intro','switch','win','lose')}
    FRONTIER_MISSIONS[key]['commands']=list(acts[0]+acts[1])
    FRONTIER_MISSIONS[key]['defense']=list(s['defense'])
    FRONTIER_MISSIONS[key]['log']=list(s['log'])
    FRONTIER_BRIEFINGS[key]={k:s[k] for k in ('chapter','opening','hacker','defender','stakes','stageObjectives','outro')}
    FRONTIER_DESCRIPTIONS[key]=dict(zip(acts[0]+acts[1],s['notes']))
    for phrase in s['defense']:
        FRONTIER_DESCRIPTIONS[key][phrase]=f'Protect the team: {phrase}. The defender must interrupt this immediate threat while the explorer recovers the next story objective.'
    FRONTIER_DESCRIPTIONS[key][s['crisis_phrase']]=s['crisis_intro']
    choices={}
    for ident,label,description,phrase,effects,outcome in s['choices']:
        choices[ident]={'label':label,'description':description,'phrase':phrase,'effects':effects,'outcome':outcome}
        FRONTIER_DESCRIPTIONS[key][phrase]=description+' '+outcome
    FRONTIER_RULES[key]={'meter':s['meter'],'direction':'high','initial':19,'hack':6,'defend':-13,'breach':19,'pulse':-13,'warning':67,'warning_text':s['warning_text'],'failure':s['failure'],'intro':s['stakes'],'encounter':s['encounter'],'encounter_intro':s['encounter_intro'],'choices':choices}
    FRONTIER_FIELDS[key]=tuple({'heading':heading,'context':context,'options':tuple({'id':ident,'label':label,'benefit':benefit,'effects':effects,'outcome':outcome} for ident,label,benefit,effects,outcome in options)} for heading,context,options in s['fields'])

FRONTIER_RULES['rift_lanterns'].update(initial=23, hack=8, defend=-15, breach=20, pulse=-16, warning=65)

FRONTIER_RULES['tide_archive'].update(initial=23, hack=8, defend=-15, breach=20, pulse=-16, warning=65)

FRONTIER_RULES['sunward_observatory'].update(initial=18, hack=7, defend=-14, breach=22, pulse=-15, warning=62)

FRONTIER_RULES['stormglass_relay'].update(initial=21, hack=7, defend=-16, breach=21, pulse=-17, warning=64)

FRONTIER_RULES['verdant_sanctuary'].update(initial=22, hack=7, defend=-15, breach=21, pulse=-16, warning=63)

FRONTIER_RULES['concord_beacon'].update(initial=24, hack=8, defend=-16, breach=21, pulse=-17, warning=64)
