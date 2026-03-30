app.controller('transaccionesRedesController', ['$scope', '$rootScope','$recursosVM',
  function($scope, $rootScope,$recursosVM) {

    $rootScope.backHeader=function(){
      window.location = "#mi-negocio-mosaico";
    }

    $rootScope.direccion = '/transaccionesRedes';
    console.log("$rootScope.direccion",$rootScope.direccion);

    $(".sidebar-right").removeClass("sidebar-open");

    $scope.init = function() {
        $scope.obtenerTiendasEnRed();
    };

    $scope.getHeightFormulario =function()
    {
        var height = $(window).height();
        var heightSaldos = ($('.headerSaldos').height()*100)/height;
        $scope.heightFormulario = (66+21.25-heightSaldos)+"vh";
                if (!$rootScope.$$phase) $rootScope.$apply();
    }

    $scope.arrayTiendasRed = [];
    $scope.comisionPorTransaccion = null;
    /*
    * Obtener las tiendas de la red de la tienda
    */
    $scope.obtenerTiendasEnRed = function(reenvio = false)
  	{
        if(!$rootScope.networkStatusConnection){
  			$scope.messageShow('<strong>¡Error!</strong> es necesario internet para cargar formulario');
  			return;
  		}
        $('#modalLoading').modal('show');
        $( ".download_text" ).html( "Obteniendo tiendas de la red" );
  		var objectPapams = {
            "idUsuario": parseInt(idTienda),
  			"idUsuarioOrigen": parseInt(infoService.idUsuarioOrigen),
  			"idDisp": infoService.macAddress,
            "idTransaction":String(generateIdTransaction(infoService.idUsuarioOrigen)),
            "versionBD": String(versionComisiones),
  			"idApp": idAppMovil,
  			"idOperacion": "2",
  			"Cifrado": true,
  			"appVersion":versionApp,
            "macAddress": String(infoService.macAddress)
  		};

  		var objectCont = {
            "transaccion": {
                "infoTransaccion": {
                    "name":"",
                    "type":"CIR",
                    "idTipoPago":5,
                    "idTransSwitch": generateIdTransaction(infoService.idUsuarioOrigen),
                },
                "idUsuarioOrigen": infoService.idUsuarioOrigen,
                "aliasUsuarioOrigen":infoService.alias
            }
        }

  		var fSuccess = function(paramEncripted) {
            var fSuccessContent = function(contentEncripted) {
                var objectRequestRegister = {
                    "request": {
                        "param": paramEncripted,
                        "cont": contentEncripted
                        // ,"@xmlns": "http://xml.netbeans.org/schema/entryEditRegistro"
                    }
                };

                var successServiceToken = function(objService) {
                    if (objService.response.error && objService.response.error != "false") {
                        $scope.messageShow('<strong>¡Error ' + objService.response.idError + '!</strong> ' + objService.response.msg);
                        $('#modalLoading').modal('hide');
                    } else {
                        var fSuccessD=function(respMsgDese){
                            var regiResp = JSON.parse(respMsgDese);
                            $scope.arrayTiendasRed =regiResp;
                            if (!$scope.$$phase) $scope.$apply();
                            $('#modalLoading').modal('hide');
                        }//fin fSuccessD

                        desencriptarThread(objService.response.msg,fSuccessD, failFunctionServerToken, null, "",infoService.key);

                    } //Fin ELSE objService.response.error
                }; //Fin Function successService

                var failFunctionServerToken = function(msg) {
                    if (msg)
                        $scope.messageShow(msg);
                    $('#modalLoading').modal('hide');
                };
                servicioPOSTGetTiendasInvitacion(JSON.stringify(objectRequestRegister), successServiceToken, failFunctionServerToken, "Obtener Token");
            };
            encriptarThread(JSON.stringify(objectCont), fSuccessContent, failFunction, null, getChecksum(), infoService.key);

  		};

  		var failFunction = function() {
  			$scope.messageShow('<strong>¡Error!</strong> No se logro procesar los datos.');
  			$('#modalLoading').modal('hide');
  		};

  		encriptarThread(JSON.stringify(objectPapams), fSuccess, failFunction);
  	}

    /*
    * Enviar formulario para transferencia de saldo a una tienda
    */
    $scope.transferenciaSaldo = function(reenvio = false)
    {

        if(!$rootScope.networkStatusConnection){
            $scope.messageShow('<strong>¡Error!</strong> es necesario internet para transferir saldo');
            return;
        }
        $('#modalLoading').modal('show');
        $( ".download_text" ).html( "Procesando transacción" );
        var objectPapams = {
                "idUsuario": parseInt(idTienda),
                "idUsuarioOrigen": parseInt(infoService.idUsuarioOrigen),
                "idDisp": infoService.macAddress,
                "idTransaction":String(generateIdTransaction(infoService.idUsuarioOrigen)),
                "versionBD": String(versionComisiones),
                "idApp": idAppMovil,
                "idOperacion": "2",
                "Cifrado": true,
                "appVersion":versionApp,
                "macAddress": String(infoService.macAddress)
            };

            var objectCont = {
            "transaccion": {
                "infoTransaccion": {
                    "name":"",
                    "type":"TRB",
                    "idTipoPago":5,
                    "idTransSwitch": generateIdTransaction(infoService.idUsuarioOrigen),
                },
                "idUsuarioOrigen": infoService.idUsuarioOrigen,
                "aliasUsuarioOrigen":infoService.alias,
                "idUsuarioAbono": JSON.parse($scope.transferencia.tienda).id_usuario,            //id_usuario del servicio de consulta tiendas
                "bolsaTA": false,                   // false: transferencia en ME, true: transferencia de bolsa comisiones TA
                "subtotal":$scope.transferencia.monto,                     // Monto a transferir
                "comision": $scope.comisionPorTransaccion,                      // Comision a cobrar por la transaccion
                "total": $scope.transferencia.monto + $scope.comisionPorTransaccion
            }
        }

        var fSuccess = function(paramEncripted) {
            var fSuccessContent = function(contentEncripted) {
                var objectRequestRegister = {
                    "request": {
                        "param": paramEncripted,
                        "cont": contentEncripted
                        // ,"@xmlns": "http://xml.netbeans.org/schema/entryEditRegistro"
                    }
                };
    
                var successServiceToken = function(objService) {
                    if (objService.response.error && objService.response.error != "false") {
                        $scope.messageShow('<strong>¡Error ' + objService.response.idError + '!</strong> ' + objService.response.msg);
                        $('#modalLoading').modal('hide');
                        $('#modal-comisionRed').modal('hide');
                    } else {
                        var fSuccessD=function(respMsgDese){
                            $('#modal-comisionRed').modal('hide');
                            $scope.transferencia = {};
                            var regiResp = JSON.parse(respMsgDese);
                            infoService.saldoRed = regiResp.comisionesRed;
                            $scope.messageShow("Saldo transferido correctamente");
                            if (!$scope.$$phase) $scope.$apply();
                            $('#modalLoading').modal('hide');
                            // setTimeout(function(){
                            //     $location.path("/bolsa_fabricante");
                            // }, 3000);
                        }//fin fSuccessD
    
                        desencriptarThread(objService.response.msg,fSuccessD, failFunctionServerToken, null, "",infoService.key);
    
                    } //Fin ELSE objService.response.error
                }; //Fin Function successService
    
                var failFunctionServerToken = function(msg) {
                    if (msg)
                        $scope.messageShow(msg);
                    $('#modalLoading').modal('hide');
                    $('#modal-comisionRed').modal('hide');
                };
                servicioPOSTTransferenciaSaldosRed(JSON.stringify(objectRequestRegister), successServiceToken, failFunctionServerToken, "Obtener Token");
            };
            encriptarThread(JSON.stringify(objectCont), fSuccessContent, failFunction, null, getChecksum(), infoService.key);
        };

        var failFunction = function() {
            $scope.messageShow('<strong>¡Error!</strong> No se logro procesar los datos.');
            $('#modalLoading').modal('hide');
            $('#modal-comisionRed').modal('hide');
        };

        encriptarThread(JSON.stringify(objectPapams), fSuccess, failFunction);
    }


    /**
     * Validar formularios
     */
    $scope.validateForm = function()
    {
        var validateReg = true;
        messageErrorValidate = "";

        if (!$scope.transferencia.tienda || $scope.transferencia.tienda == "") {
            validateReg = false;
            messageErrorValidate += "Seleccione una tienda.";
        }

        if(!$scope.transferencia.monto || $rootScope.numberValidate($scope.transferencia.monto,true,false)){
            validateReg = false;
            messageErrorValidate += "Monto invalido.";
        }
        if (!validateReg) {
            $scope.messageShow("<strong>¡Ups! </strong>" + messageErrorValidate);
        }
        if(validateReg){
            //Cargando comisiones
            $scope.getCatalogoComisionesTransacciones()
            .then(
                function (objComisiones) {
                    if(objComisiones && objComisiones.TRB && objComisiones.TRB["0"]){
                        //Cargar comisiones
                        let comisiones = objComisiones.TRB["0"];
                        if(comisiones.condicionCliente > 0){
                            if(parseInt($scope.transferencia.monto) < comisiones.condicionCliente)
                            {
                                $scope.comisionPorTransaccion = comisiones.comisionCliente;
                            } else {
                                $scope.comisionPorTransaccion = Math.round((comisiones.porcentajeComison/100)*parseInt($scope.transferencia.monto));
                            }
                        } else {
                            if(comisiones.comisionCliente > 0){
                                $scope.comisionPorTransaccion = comisiones.comisionCliente;
                            } else if(comisiones.porcentajeComison >0)
                            {
                                $scope.comisionPorTransaccion = Math.round((comisiones.porcentajeComison/100)*parseInt($scope.transferencia.monto));
                            }
                        }
                        //Abrir modal de confirmación
                        if (!$scope.$$phase) $scope.$apply();
                        $('#modal-comisionRed').modal('show');

                    }else{
                        $scope.messageShow("<strong>¡Ups! </strong> No se encontraron comisiones para la transacción.");        
                    }
                    
                }
            ).catch(function (error) {
                $scope.messageShow("<strong>¡Ups! </strong> No fue posible cargar las comisiones, valide su internet, si el problema sigue, contacte a UMS. ");
            });
        }
    }

    
    /***********************************************************************
    * Inicialización de función
    ***********************************************************************/

    $scope.init();
  }
]);
