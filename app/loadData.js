var request = require('request');
var _ = require('underscore');
var Result;

module.exports = function (params, callback) {
	CrimsonResult = [];
	getData(params, function(response){
		if(response == "SUCCESS"){
			callback(null, Result);
		}else{
			callback(response, null);
		}
	});
};

function getData(params, callback){
	Result = params;
	callback('SUCCESS');
}

