'use strict';
// The three earlier events retain their original controls and save slots.
const StudioEvents=typeof module!=='undefined'&&module.exports?{
 ...require('./formGames.js'),...require('./engineeringGames.js'),
 ...require('./logicGames.js'),...require('./artsGames.js')
}:{...FormGames,...EngineeringGames,...LogicGames,...ArtsGames};
if(typeof module!=='undefined'&&module.exports)module.exports=StudioEvents;
