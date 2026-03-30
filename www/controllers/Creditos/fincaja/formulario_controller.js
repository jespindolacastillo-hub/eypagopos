app.controller('formularioFcController', function($scope, $location, $rootScope, $sce){

    $rootScope.backHeader=function(){
		window.location = "#credito";
	}

	/**
	 * Habilita la rotación únicamente en dispositivos ios.
	 * Return true para habilitar o Return false para deshabilitar.
	 */
	window.shouldRotateToOrientation = function(degrees) {
 		return true;
	}

	//Hide Sidebar
	$(".sidebar-right").removeClass("sidebar-open");

    /*
	* GUK
	*/
      /* FUNCIONES*/
       var failFunction = function(msg){
					if(msg)
					$('#modalLoading').modal('hide');
						$scope.messageShow(msg);
				};

        var cskSuccess  =function(registroResp){
			           				console.log("DECRIPT URL",registroResp);
                                    var iframe = document.getElementById("iframeKubo");
		                            iframe.src = registroResp;
									$('#modalLoading').modal('hide');
		}

        var successTransactionFC = function(objService){
		   if(objService.response.error && objService.response.error != "false"){
				failFunction("¡Error "+objService.response.idError+"! "+objService.response.msg);
	       } else {  	
           desencriptarThread(objService.response.msg,cskSuccess, failFunction, null, null, infoService.key);   
		   }
	    }

    var fSuccess = function(ContEncripter){
			var requestFC = {"request":
												{
													"cont":ContEncripter,
													"param":$scope.param,
											 	 	"@xmlns": "http://xml.netbeans.org/schema/genericEntranceSchema"
												}
			        };
					servicioPOSTMovil(JSON.stringify(requestFC),successTransactionFC,failFunction,"Consulta Saldo");
		}

	 var functionSuccess = function(param){
		   $scope.param = param;
		   var cont= {
					    "Transaccion":{
								"InfoTransaccion":{
											"name":"",
											"type": "GUK",
											"idTipoPago": "5",
											"idTransSwitch":generateIdTransaction(infoService.idUsuarioOrigen),
											"subtotal":"0.0"
										},
									  	"versionComisiones":versionComisiones,
										"idUsuarioOrigen":infoService.idUsuarioOrigen,
										"aliasUsuarioOrigen":infoService.alias
								}
						};
					console.log("cont",cont);

					encriptarThread(JSON.stringify(cont),fSuccess, failFunction, null, "",  infoService.key);
	  }
      /* FUNCIONES --FIN--*/

	  setTimeout(function(){
		  $('#modalLoading').modal('show');
            getNewParamMovilServiceThread(failFunction,functionSuccess);	
      },500);
});