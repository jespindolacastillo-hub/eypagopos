var COGNITO_IDENTITY_POOL_ID = "us-east-1:058d977c-c41c-43e5-867b-a62ad9e5d985";
var MOBILE_ANALYTICS_APP_ID = "bf2085d4181043159d5c2847b6319fbb";
var options = "";
var mobileAnalyticsClient;
var bndIsTpv = false;

function getScriptPath(foo){ return window.URL.createObjectURL(new Blob([foo.toString().match(/^\s*function\s*\(\s*\)\s*\{(([\s\S](?!\}$))*[\s\S])/)[1]],{type:'text/javascript'})); }

function startAnalitycsService(tienda, isTpv){
	bndIsTpv = isTpv;
	AWS.config.region = 'us-east-1';
    AWS.config.credentials = new AWS.CognitoIdentityCredentials({
        IdentityPoolId: COGNITO_IDENTITY_POOL_ID
    });

	options = {
        appId : MOBILE_ANALYTICS_APP_ID,
		platform: 'Android',
		logger:console,
		globalAttributes: {
    		'clientId': tienda,
    		'AccountType' : ambienteDevices,
    		'app' : 'appD00'
		}
    };

    AWS.config.credentials.get(function(err) {
	    if (err) {
	        console.log("Error: "+err);
	        return;
	    }
	    var cognitoSyncClient = new AWS.CognitoSync();
	    cognitoSyncClient.listDatasets({
	        IdentityId: AWS.config.credentials.identityId,
	        IdentityPoolId: COGNITO_IDENTITY_POOL_ID
	    }, function(err, data) {
	        if ( !err ) {
	            console.log(JSON.stringify(data));
	        }
	    });
	});

    mobileAnalyticsClient = new AMA.Manager(options);
}



function sendAnalyticEvent(eventName,attributeName1,attributeValue1)
{
	// console.warn("es tpv? "+ bndIsTpv);
	// //if(!bndIsTpv)
	// //{
	// 		var bb = new Blob(["onmessage = function(e) { postMessage('msg from worker'); }"]);
	//
	// 		var blobURL = window.URL.createObjectURL(bb);
	//
	// 		var worker = new Worker(blobURL);
	//
	// 		worker.onmessage =  function(e)
	// 		{
	// 				console.log("in worked", e);
	//
	// 				var attribute = attributeName1;
	// 				//console.log("antes de enviar el evento "+attribute);
	//
	// 				var obj={};
	// 				obj[attributeName1]=attributeValue1;
	// 			//	obj["application_title"] = "Virtual Market Movil";
	// 				//obj["application_version_name"] = infoService.versionApp;
	// 				var dataAnalytic = {};
	// 				dataAnalytic.data = obj;
	// 				dataAnalytic.state = "Virtual Market Movil "+infoService.versionApp;
	// 				dataAnalytic.from = infoService.idUsuarioOrigen;
	// 				//console.log("valeur de attributeValue1 "+attributeValue1);
	//
	// 				try {
	// 					console.log("record event",dataAnalytic);
	// 					console.log("record event",eventName);
	// 					mobileAnalyticsClient.recordEvent(eventName,dataAnalytic,{'clientid':parseInt(idTienda)});
	// 					mobileAnalyticsClient.submitEvents();
	// 					console.log("despues de envuar el evento");
	// 				}
	// 				catch(err) {
	// 					console.log("ERROR AL ENVIAR EL ANALITICO", err);
	// 				}
	// 		};
	//
	//
	// 		var settings  = {};
	// 		settings.attributeName1 = attributeName1;
	// 		settings.eventName = eventName;
	// 		settings.attributeValue1 = attributeValue1;
	//
	// 			worker.postMessage(settings);
	//}

}
