var _ = require('underscore');
var moment = require('moment');

var Params;

module.exports = function(params) {
	Params = params;
	return chartData();
};

function chartData(){
	console.log(Params);
	return Params;
}