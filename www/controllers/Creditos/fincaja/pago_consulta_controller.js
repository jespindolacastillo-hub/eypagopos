app.controller('pagoConsultaFcController', function($scope, $location, $rootScope){

	/*
	* CREDITOS FINANCIEROS
	*/

     $scope.bolsa = infoService.saldoBE;
	 $scope.datos = $rootScope.csfc;
	 $scope.pagos = $rootScope.pagosFincaja;
	 $scope.datos.pagos_pendientes=0;
     $.each($scope.pagos, function(i, pago) {
        console.log("pago " +i,pago.estatus_pago);
		if(pago.estatus_pago == "Pendiente"){
		$scope.datos.pagos_pendientes++;
		}
     });

	 $scope.changeSectionPago = function(){
		 if($("#consultaView").css("display")=="block"){
			 document.getElementById("consultaView").style.display = "none";
       document.getElementById("pagoView").style.display = "block";
       document.getElementById("saldoButton").classList.remove("activo");
       document.getElementById("pagoButton").className += " activo";
		 }
	 }

	  $scope.changeSectionConsulta = function(){
		 if($("#pagoView").css("display")=="block"){
			 document.getElementById("pagoView").style.display = "none";
        document.getElementById("consultaView").style.display = "block";
        document.getElementById("pagoButton").classList.remove("activo");
        document.getElementById("saldoButton").className += " activo";
		 }

	 }

	 $scope.lck = function() {

      /* FUNCIONES*/
       var failFunction = function(msg){
					if(msg)
					$('#modalLoading').modal('hide');
						$scope.messageShow(msg);
				};

  var lckSuccess  =function(registroResp){
			           				console.log("DECRIPT",registroResp);
			           			    $('#modalLoading').modal('hide');
									$scope.recibo = JSON.parse(registroResp).ticket;
				 					console.log("object",$scope.recibo);
									$scope.$apply();
									   delete $scope.pagos;
									   delete $scope.datos;
									   delete $rootScope.csfc;
									   delete $rootScope.pagosFincaja;
									$('#errorModal').modal();
									firebase.database().ref("Tiendas/" + idTienda + "/configuraciones/configCreditos/KUBO/envioSolicitud").set(true);
									firebase.database().ref("Tiendas/" + idTienda + "/configuraciones/configCreditos/KUBO/fechaSolicitud").set("");
										setTimeout(function(){
											$('#errorModal').modal('hide');
											$location.path('/credito');
							                $scope.$apply();
										}, 10000);
		}


        var successTransactionFC = function(objService){
		   if(objService.response.error && objService.response.error != "false"){
				failFunction("¡Error "+objService.response.idError+"! "+objService.response.msg);
				console.log("DECRIPT lck",objService);

	       } else {

			    desencriptarThread(objService.response.msg,lckSuccess, failFunction, null, null, infoService.key);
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
											"type": "LCK",
											"idTipoPago": "5",
											"idTransSwitch":generateIdTransaction(infoService.idUsuarioOrigen),
											"subtotal":$scope.datos.para_liquidar,
											"financiera":"FINCAJA"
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
        $('#confirmarModal').modal('hide');
	  if($rootScope.networkStatusConnection){
		  if($scope.datos.para_liquidar <= $scope.bolsa){
		    $('#modalLoading').modal('show');
            getNewParamMovilServiceThread(failFunction,functionSuccess);
			}else{
		 failFunction("Dinero en bolsa insuficiente para realizar el pago.");
	     }
	 } else{
		 failFunction("No hay conexión a internet");
	 }

	}

	$scope.verPagos = function(){
		if($scope.pagos != null || $scope.pagos.length > 0){
		$location.path('/tablaPagos-fincaja');
		$scope.$apply();
		} else{
			$scope.messageShow("No disponible");
		}
	}

	$scope.confirmar= function(){
		$('#confirmarModal').modal();
	}
});
