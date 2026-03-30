app.controller('creditoController', function($scope, $location, $rootScope){

//INIT
	var flag = false;
	var flagSolicitud = false;
	$scope.kubo = false;
	$scope.backColorFC = "#FFFFFF";
	$scope.fincaja = false;
	$scope.idCredito = 0;
	$scope.verMas = {
		'kubo': true,
		'fincaja': true
	};
	$scope.checkbox = {
		'terminos': false
	};

	$rootScope.direccion = $location.path();

	$scope.getCreditoFlags = function() {
		console.log("Obtener banderas de crédito!");
		var refCreditoFlags = firebase.database().ref("Tiendas/" + idTienda + "/configuraciones/configCreditos");
		refCreditoFlags.once("value",function(snapshot){
			if(snapshot.exists())
			{
				$scope.sincredito = false;
				flags=snapshot.val();
				console.log("banderas crédito",flags);
				if(flags.KUBO){
				$scope.kubo = flags.KUBO.status;
						$scope.kuboSolicitud = flags.KUBO.envioSolicitud;
				}
				if(flags.FINCAJA){
					$scope.fincaja = flags.FINCAJA.status;
					$scope.fincajaSolicitud = flags.FINCAJA.envioSolicitud;
				}
				$scope.$apply();
			}
			else
			{
				$scope.sincredito = true;
			}
		});
     }

	$scope.getCreditoFlags();

	//csk- Verifica estatus de crédito
	$scope.csk = function(idCredito) {

	  if(idCredito == 1){
		flag= $scope.kubo;
		flagSolicitud = $scope.kuboSolicitud;
	  } else if(idCredito == 2){
        flag= $scope.fincaja;
		flagSolicitud = $scope.fincajaSolicitud;
	  }

      /* FUNCIONES*/
       var failFunction = function(msg){
					if(msg)
					$('#modalLoading').modal('hide');
						$scope.messageShow(msg);
		};

        var cskSuccess  =function(registroResp){
			           				console.log("DECRIPT",registroResp);

			           				var csk = null;
									csk = JSON.parse(registroResp).info;
				 					console.log("object",csk);

					try{
						if(csk.estatus==1){
							$('#modalLoading').modal('hide');
							$scope.idCredito=idCredito;
							$scope.montoCredito=csk.monto;
							$scope.nombreCredito=csk.nombre;
							$scope.$apply();
                            $('#solicitar').modal('show');
						}  else if(csk.estatus==2){
							  failFunction("Tu crédito esta siendo procesado.");
						}else if(csk.estatus==3){
							$('#modalLoading').modal('hide');
                          if(idCredito == 1){
							$rootScope.csk = csk;
							var pagosKubo = JSON.parse(registroResp).pagos;
							console.log("PAGOS",pagosKubo);
							$rootScope.pagosKubo = pagosKubo;
							$location.path('/pagoConsulta-kubo');
							$scope.$apply();
						  } else if(idCredito == 2){
                            $rootScope.csfc = csk;
							$rootScope.pagosFincaja = JSON.parse(registroResp).pagos;
							$location.path('/pagoConsulta-fincaja');
							$scope.$apply();
						  }

						} else if(csk.estatus==4){
							  failFunction("Tu crédito ha sido liquidado.");
						} else if(csk.estatus==5){
							  failFunction("Tu crédito fue cancelado.");
						} else {
							  failFunction("Ha ocurrido un error.");
						}

					} catch(csk){
						csk = JSON.parse(registroResp).Transaccion;
				 					console.log("object",csk);
                        if(csk.versionComisiones && csk.versionComisiones != ""){

											var versionComisiones = csk.versionComisiones;
											var datasTest={
												versionComisiones:versionComisiones
											};
											var fchangeVersion = function(){
												console.log("SUCCESS cambio de version");
												$scope.csk(idCredito);
											}
											dbSql.updateRows("VersionInformation",datasTest,[],[],fchangeVersion);

						 }else{
							 failFunction("Ha ocurrido un error.");
						 }
						}

		}

        var successTransaction = function(objService){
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
					servicioPOSTMovil(JSON.stringify(requestFC),successTransaction,failFunction,"Consulta Saldo");
		}

	    var functionSuccess = function(param){
			var financiera = "";
	       if(idCredito == 1){
		     financiera= "KUBO";
	       } else if(idCredito == 2){
			   financiera = "FINCAJA";
	       }
		   $scope.param = param;
		   var cont= {
					    "Transaccion":{
								"InfoTransaccion":{
											"name":"",
											"type": "CSK",
											"idTipoPago": "5",
											"idTransSwitch":generateIdTransaction(infoService.idUsuarioOrigen),
											"subtotal":"0.0",
											"financiera":financiera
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

	      if($rootScope.networkStatusConnection && flag){
		    $('#modalLoading').modal('show');
            getNewParamMovilServiceThread(failFunction,functionSuccess);
	      } else{
			  if(!flag){
            failFunction("Contacta a la financiera para tener acceso a este servicio.");
			  }else{
		    failFunction("No hay conexión a internet");
			}
	      }

	}

	$scope.mensajes = function(){
       $location.path('/notificaciones');
	   $scope.$apply();
	}

	$scope.callClientFunction = function() {
		var clientPhone =$scope.phoneNumber;
		$('#contactarModal').modal('hide');
        if (clientPhone != null && clientPhone != undefined && clientPhone.length == 10) {
            window.plugins.CallNumber.callNumber(function(){console.log('calling cellphone')}, function(){console.log('error calling cellphone')}, clientPhone, true);
        } else {
            $scope.messageShow("Verifique el Teléfono del cliente.");
        }
    };

	$scope.confirmar= function(id){
		switch (id) {
			//kubo
			case 1:
				$scope.phoneNumber = '5562690024';
				break;
			//fincaja
           case 2:
				$scope.phoneNumber = '5552508887';
				break;
			default:
			    $scope.messageShow('Número no disponible');
				break;
		}
		$scope.$apply();
		$('#contactarModal').modal();
	}


//Método que formatea un objeto date, recibe el formato y el date, regresa un string
    $scope.formatDate = function(date, format){
        var fechaFormateada = "No se encontró formato";
        var anio = date.getFullYear();
        var mes = date.getMonth() + 1;
        if(mes<10){
            mes = "0" + mes;
        }
        var dia = date.getDate();
        if(dia<10){
            dia = "0" + dia;
        }
        var hora = date.getHours();
        if(hora<10){
            hora = "0" + hora;
        }
        var minutos = date.getMinutes();
        if(minutos<10){
            minutos = "0" + minutos;
        }
        var segundos = date.getSeconds();
        if(segundos<10){
            segundos = "0" + segundos;
        }

        //Agregar cualquier formato
        switch(format){
            case "yyyy/mm/dd":{
                fechaFormateada = anio + "/" + mes + "/" + dia;
                break;
            }
            case "yyyy-mm-dd":{
                fechaFormateada = anio + "-" + mes + "-" + dia;
                break;
            }
            case "yyyy-mm-dd hh:mm:ss":{
                fechaFormateada = anio + "-" + mes + "-" + dia + " " + hora + ":" + minutos + ":" + segundos;
                break;
            }
        }

        return fechaFormateada;
    };

    $scope.solicitarCredito= function(){
		$('#solicitar').modal('hide');
		if(flagSolicitud){
		  try{
		      var modulo = null;
		      var claveFormato = null;
		      var referencia = null;
              var nodo = null;
			  var sendEmail = true;
		      switch($scope.idCredito){
			   //id 1 KUBO
			   case 1:{
				      modulo = 'Kubo';
				      claveFormato = 'KuboFin';
				      referencia = 'example@financiera.mx';
                      nodo ='KUBO';
                      break;
			   }
			   case 2:{
				   nodo ='FINCAJA';
				   sendEmail = false;

				    var solicitudCredito = {
						"tiendaId": parseInt(idTienda),
                        "financiera": nodo,
                        "fechaAceptacion": $scope.formatDate(new Date(),"yyyy-mm-dd hh:mm:ss")
                 };
           console.log("Objeto Envio:",solicitudCredito);

           var insertSolicitudCredito = firebase.database().ref("aceptacionCredito").push().key;
           firebase.database().ref("aceptacionCredito/"+insertSolicitudCredito).set(solicitudCredito);
				   break;
			   }
		   }
		   if(sendEmail){
		   var mensajeriaForm = {
                  'tipoEnvio'    :  1,
                  'modulo'       :  modulo,
                  'fechaEnvio'   :  $scope.formatDate(new Date(),"yyyy-mm-dd hh:mm:ss"),
                  'status'       :  1,
                  'info'         :  JSON.stringify({'idTienda':idTienda}),
                  'claveFormato' :  claveFormato,
                  'referencia'   :  referencia,
                  'idTienda'     :  idTienda,
                  'movilId'      :  infoService.idUsuarioOrigen
           };
           console.log("Objeto Envio:",mensajeriaForm);

           var newEnvioMensajeria = firebase.database().ref("envioMensajeria").push().key;
           firebase.database().ref("envioMensajeria/"+newEnvioMensajeria).set(mensajeriaForm);
		}
		firebase.database().ref("Tiendas/" + idTienda + "/configuraciones/configCreditos/"+nodo+"/envioSolicitud").set(false);
        firebase.database().ref("Tiendas/" + idTienda + "/configuraciones/configCreditos/"+nodo+"/fechaSolicitud").set($scope.formatDate(new Date(),"yyyy-mm-dd hh:mm:ss"));
		$('#succesMessage').modal('show');
		$scope.getCreditoFlags();

	      }catch($scope){
             $scope.messageShow('Ocurrio un error. Intenta más tarde.');
	      }
        }else{
	       $scope.messageShow('Ya enviaste una solicitud de crédito a esta Financiera.');
	    }
	}

	$scope.verMas= function(idC){
      if(idC==1){
		  if(!$scope.verMas.kubo){
            $scope.verMas.kubo=true;
		    $scope.verMas.fincaja=false;
			$scope.backColorFC = "#FFFFFF";
		  } else {
			$scope.verMas.kubo=false;
		  }
	  } else if(idC==2){
		  if(!$scope.verMas.fincaja){
              $scope.verMas.kubo=false;
		      $scope.verMas.fincaja=true;
			  $scope.backColorFC = "linear-gradient(to right, #0268ab, #0c61a6 9%, #314494 48%, #483289 80%, #512b85);";
	  } else {
			$scope.verMas.fincaja=false;
			$scope.backColorFC = "#FFFFFF";
		  }
	  }
	  $scope.$apply();
	}
});
