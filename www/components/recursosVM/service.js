'use strict';

angular.module('app.service', [])
    .factory('$sync',['$rootScope','$q','$privateService',function($rootScope, $q,$privateSync){
        return{
            insertObject:function(object, type, uniqueKey){
                var deferred = $q.defer();                
                
                return deferred.promise; 
            }
        }
    }]).factory('$privateService',['$rootScope','$q',function($rootScope, $q){
        return{
            getTransacciones:function(type) {
                var deferred = $q.defer();
                
                return deferred.promise;
            }
        };
    }]);


angular.module('app.service.order', [])
    .factory('$serviceOrder',['$rootScope','$q','$privateService','$cifradoService',function($rootScope, $q,$privateService, $cifradoService){
        return{
            saveConfiguration:function(objConfig){
                var deferred = $q.defer();

                $privateService.getParam().then(
                    function (param) {
                        $privateService.saveConfigurationOrder(objConfig).then(
                            function (cont) {
                                var request = {
                                    "request":{
                                        "param" : param,
                                        "cont" : cont
                                    }
                                };
                                $privateService.callService("moduloPedidos",JSON.stringify(request)).then(
                                    function (json) {
                                        if(json && json.response){
                                            let response = json.response;
                                            if(response && response.error){//Ocurrió un error                                            
                                                deferred.reject(response.idError+" - "+response.descripcionError);
                                            }else if(response && !response.error && response.msg){
                                                deferred.resolve(response.msg);
                                            }else{
                                                deferred.reject("No se obtuvo respuesta del servidor.");
                                            }    
                                        }else{
                                            deferred.reject("No se obtuvo respuesta del servidor.");
                                        }                                    
                                    }
                                ).catch(function (err) {
                                    console.error(err);
                                    deferred.reject(err);
                                });                                
                            }
                        ).catch(function (err) {
                            console.error(err);
                            deferred.reject(err);
                        });                         
                    }
                ).catch(function (err) {
                    console.error(err);
                    deferred.reject(err);
                }); 

                return deferred.promise;
            },
            getOrder:function(history, option = 0){
                var deferred = $q.defer();

                $privateService.getParam().then(
                    function (param) {
                        $privateService.getOrderCont(history, option).then(
                            function (cont) {
                                var request = {
                                    "request":{
                                        "param" : param,
                                        "cont" : cont
                                    }
                                };
                                $privateService.callService("pedidosTienda",JSON.stringify(request)).then(
                                    function (json) {
                                        if(json && json.response){
                                            let response = json.response;
                                            if(response && response.error){//Ocurrió un error                                            
                                                deferred.reject(response.idError+" - "+response.descripcionError);
                                            }else if(response && !response.error && response.msg){
                                                $cifradoService.decifrar(response.msg,infoService.key).then(
                                                    function (msg) {
                                                        if(msg){
                                                            deferred.resolve(JSON.parse(msg));
                                                        }else{
                                                            deferred.reject("Respuesta inesperada del servidor.");
                                                        }
                                                    }
                                                ).catch(function (err) {
                                                    console.error(err);
                                                    deferred.reject(err);
                                                });
                                            }else{
                                                deferred.reject("No se obtuvo respuesta del servidor.");
                                            }    
                                        }else{
                                            deferred.reject("No se obtuvo respuesta del servidor.");
                                        }                                    
                                    }
                                ).catch(function (err) {
                                    console.error(err);
                                    deferred.reject(err);
                                });                                
                            }
                        ).catch(function (err) {
                            console.error(err);
                            deferred.reject(err);
                        });                         
                    }
                ).catch(function (err) {
                    console.error(err);
                    deferred.reject(err);
                }); 

                return deferred.promise;
            },
            getOrderById:function(idOrder){
                var deferred = $q.defer();

                $privateService.getParam().then(
                    function (param) {
                        $privateService.getOrderByIdCont(idOrder).then(
                            function (cont) {
                                var request = {
                                    "request":{
                                        "param" : param,
                                        "cont" : cont
                                    }
                                };
                                $privateService.callService("pedidoId",JSON.stringify(request)).then(
                                    function (json) {
                                        if(json && json.response){
                                            let response = json.response;
                                            if(response && response.error){//Ocurrió un error                                            
                                                deferred.reject(response.idError+" - "+response.descripcionError);
                                            }else if(response && !response.error && response.msg){
                                                $cifradoService.decifrar(response.msg,infoService.key).then(
                                                    function (msg) {
                                                        if(msg){
                                                            deferred.resolve(JSON.parse(msg));
                                                        }else{
                                                            deferred.reject("Respuesta inesperada del servidor.");
                                                        }
                                                    }
                                                ).catch(function (err) {
                                                    console.error(err);
                                                    deferred.reject(err);
                                                });
                                            }else{
                                                deferred.reject("No se obtuvo respuesta del servidor.");
                                            }    
                                        }else{
                                            deferred.reject("No se obtuvo respuesta del servidor.");
                                        }                                    
                                    }
                                ).catch(function (err) {
                                    console.error(err);
                                    deferred.reject(err);
                                });                                
                            }
                        ).catch(function (err) {
                            console.error(err);
                            deferred.reject(err);
                        });                         
                    }
                ).catch(function (err) {
                    console.error(err);
                    deferred.reject(err);
                }); 

                return deferred.promise;
            },
            changeStatusOrder:function(idPedido, idStatus, idTipoPago){ //3 Por confirmar, 5 En reparto, 6 Entregado, 7 Candelado, 8 Cerrado
                var deferred = $q.defer();

                $privateService.getParam().then(
                    function (param) {
                        $privateService.changeStatusOrderCont(idPedido, idStatus, idTipoPago).then(
                            function (cont) {
                                var request = {
                                    "request":{
                                        "param" : param,
                                        "cont" : cont
                                    }
                                };
                                $privateService.callService("statusPedido",JSON.stringify(request)).then(
                                    function (json) {
                                        if(json && json.response){
                                            let response = json.response;
                                            if(response && response.error){//Ocurrió un error                                            
                                                deferred.reject(response.idError+" - "+response.descripcionError);
                                            }else if(response && !response.error && response.msg){
                                                deferred.resolve(response.msg);
                                            }else{
                                                deferred.reject("No se obtuvo respuesta del servidor.");
                                            }    
                                        }else{
                                            deferred.reject("No se obtuvo respuesta del servidor.");
                                        }                                    
                                    }
                                ).catch(function (err) {
                                    console.error(err);
                                    deferred.reject(err);
                                });                                
                            }
                        ).catch(function (err) {
                            console.error(err);
                            deferred.reject(err);
                        });                         
                    }
                ).catch(function (err) {
                    console.error(err);
                    deferred.reject(err);
                }); 

                return deferred.promise;
            },
            updateOrder:function(order, idStatus = 3){
                var deferred = $q.defer();

                $privateService.getParam().then(
                    function (param) {
                        $privateService.updateOrderCont(order, idStatus).then(
                            function (cont) {
                                var request = {
                                    "request":{
                                        "param" : param,
                                        "cont" : cont
                                    }
                                };
                                $privateService.callService("actualizaPedido",JSON.stringify(request)).then(
                                    function (json) {
                                        if(json && json.response){
                                            let response = json.response;
                                            if(response && response.error){//Ocurrió un error                                            
                                                deferred.reject(response.idError+" - "+response.descripcionError);
                                            }else if(response && !response.error && response.msg){
                                                deferred.resolve(response.msg);
                                            }else{
                                                deferred.reject("No se obtuvo respuesta del servidor.");
                                            }    
                                        }else{
                                            deferred.reject("No se obtuvo respuesta del servidor.");
                                        }                                    
                                    }
                                ).catch(function (err) {
                                    console.error(err);
                                    deferred.reject(err);
                                });                                
                            }
                        ).catch(function (err) {
                            console.error(err);
                            deferred.reject(err);
                        });                         
                    }
                ).catch(function (err) {
                    console.error(err);
                    deferred.reject(err);
                }); 

                return deferred.promise;
            },
            inviteO2go:function(cellphone){
                var deferred = $q.defer();

                $privateService.getParam().then(
                    function (param) {
                        $privateService.inviteO2goCont(cellphone).then(
                            function (cont) {
                                var request = {
                                    "request":{
                                        "param" : param,
                                        "cont" : cont
                                    }
                                };
                                $privateService.callService("invitacion",JSON.stringify(request)).then(
                                    function (json) {
                                        if(json && json.response){
                                            let response = json.response;
                                            if(response && response.error){//Ocurrió un error                                            
                                                deferred.reject(response.idError+" - "+response.descripcionError);
                                            }else if(response && !response.error && response.msg){
                                                deferred.resolve(response.msg);
                                            }else{
                                                deferred.reject("No se obtuvo respuesta del servidor.");
                                            }    
                                        }else{
                                            deferred.reject("No se obtuvo respuesta del servidor.");
                                        }                                    
                                    }
                                ).catch(function (err) {
                                    console.error(err);
                                    deferred.reject(err);
                                });                                
                            }
                        ).catch(function (err) {
                            console.error(err);
                            deferred.reject(err);
                        });                         
                    }
                ).catch(function (err) {
                    console.error(err);
                    deferred.reject(err);
                }); 

                return deferred.promise;
            }
        }
    }]).factory('$serviceGeneral',['$rootScope','$q','$privateService','$cifradoService',function($rootScope, $q,$privateService, $cifradoService){
        return{
            getInvRot: function (request) {
                let deferred = $q.defer();
                $privateService.callServiceGeneral(urlInvRotacion, JSON.stringify(request)).then(
                    function (response) {
                        if (response && response.error) {//Ocurrió un error                                            
                            deferred.reject(response.idError + " - " + response.descripcionError);
                        } else if (response && !response.error && response.inventario) {
                            deferred.resolve(response);
                        } else {
                            deferred.reject("No se obtuvo respuesta del servidor.");
                        }
                    }
                ).catch(function (err) {
                    console.error(err);
                    deferred.reject(err);
                });
                return deferred.promise;
            },
            doSync: function (versionVentas, versionInventarios) {
                let deferred = $q.defer();
                //Valida ultima ejecución
                let date = new Date();
                let milliseconds = date.getTime();
                let inTime = true;
                if ($rootScope.timeLastSinc) {
                    if ((milliseconds - $rootScope.timeLastSinc) < 30000) {
                        inTime = false;
                    }else{
                        $rootScope.timeLastSinc = milliseconds;
                    }
                } else {
                    $rootScope.timeLastSinc = milliseconds;
                }
                if (inTime) {
                    $privateService.getParam().then(
                        function (param) {
                            $privateService.getSyncCont(versionVentas, versionInventarios).then(
                                function (cont) {
                                    console.info("Inicia consulta del SYNC inventario y ventas.");
                                    let request = {
                                        "param": param,
                                        "cont": cont
                                    };
                                    $privateService.callServiceGeneral(urlSync, JSON.stringify(request)).then(
                                        function (response) {
                                            if (response && response.error) {//Ocurrió un error                                            
                                                deferred.reject(response.idError + " - " + response.descripcionError);
                                            } else if (response && !response.error && response.msg.ventasSync && response.msg.inventariosSync) {
                                                deferred.resolve(response.msg);
                                            } else {
                                                deferred.reject("No se obtuvo respuesta del servidor.");
                                            }
                                        }
                                    ).catch(function (err) {
                                        console.error(err);
                                        deferred.reject(err);
                                    });
                                }
                            ).catch(function (err) {
                                console.error(err);
                                deferred.reject(err);
                            });
                        }
                    ).catch(function (err) {
                        console.error(err);
                        deferred.reject(err);
                    });
                } else {
                    deferred.reject("No se ejecuta consulta por ser muy reciente");
                }
                return deferred.promise;
            },
            doSyncMovInv: function (arrayInventary) {
                let deferred = $q.defer();
                //Valida ultima ejecución

                $privateService.getParam().then(
                    function (param) {
                        $privateService.getSyncMovInvCont(arrayInventary).then(
                            function (cont) {
                                console.info("Inicia upload de inventario.");
                                let request = {
                                    "param": param,
                                    "cont": cont
                                };
                                $privateService.callServiceGeneral(urlMovInv, JSON.stringify(request)).then(
                                    function (response) {
                                        if (response && response.error) {//Ocurrió un error                                            
                                            deferred.reject(response.idError + " - " + response.descripcionError);
                                        } else if (response && !response.error && response.msg) {
                                            //Decifrar msg
                                            $cifradoService.decifrar(response.msg, infoService.key).then(
                                                function (msg) {
                                                    if (msg) {
                                                        deferred.resolve(JSON.parse(msg));
                                                    } else {
                                                        deferred.reject("Respuesta inesperada del servidor.");
                                                    }
                                                }
                                            ).catch(function (err) {
                                                console.error(err);
                                                deferred.reject(err);
                                            });
                                        } else {
                                            deferred.reject("No se obtuvo respuesta del servidor.");
                                        }
                                    }
                                ).catch(function (err) {
                                    console.error(err);
                                    deferred.reject(err);
                                });
                            }
                        ).catch(function (err) {
                            console.error(err);
                            deferred.reject(err);
                        });
                    }
                ).catch(function (err) {
                    console.error(err);
                    deferred.reject(err);
                });

                return deferred.promise;
            },
        }
    }]).factory('$privateService',['$rootScope','$q','$cifradoService',function($rootScope, $q,$cifradoService){
        return{
            getParam:function(cifrado = true){
                var deferred = $q.defer();
                
                var param = {
                    "idTienda":String(infoService.idTienda),
                    "idUsuarioOrigen":String(infoService.idUsuarioOrigen),
                    "idDisp" : String(infoService.macAddress),
                    "alias":infoService.alias,
                    "idApp" : infoService.idAppMovil,
                    "appVersion" : infoService.versionApp,
                    "cifrado":true
                };

                if(cifrado){
                    $cifradoService.cifrar(JSON.stringify(param),passphrase).then(
                        function (paramCifrado) {
                            console.log("getParam","param cifrado.");
                            
                            deferred.resolve(paramCifrado);
                        }
                    ).catch(function (err) {
                        console.error(err);
                        deferred.reject(err);
                    });
                }else{
                    deferred.resolve(param);
                }                
                return deferred.promise;
            },
            callService:function(peticion, datos,timeout = 0) {
                var deferred = $q.defer();
                $.ajax({
                    url: urlPedidos+peticion,
                    timeout:timeout,
                    method: "POST",
                    type: 'POST',
                    data: datos,
                    dataType: "JSON",
                    crossDomain: true,
                    beforeSend: function(xhr, settings) {
                        xhr.setRequestHeader("Content-Type", "application/json");
                        xhr.setRequestHeader("Accept", "application/json");
                        console.log("loading Servicio Web ....");
                    }
                }).always(function(xhr, status) {
                    console.log("Terminado, Servicio Web ....");
                }).fail(function(xhr, status, error) {
                    deferred.reject('<strong>¡Error!</strong> Verifique su conexión a internet e intente nuevamente.');
                }).done(function(data, status, xhr) {
                    console.log(data);
                    console.log(status);
                    console.log(xhr);
                    if (data != null && data != "") {
                        try {
                            deferred.resolve(data);
                        } catch (err) {
                            deferred.reject('<strong>¡Error!</strong> La respuesta del servidor genero un error, intente nuevamente.');
                        }
                    } else {
                        deferred.reject('<strong>¡Error en la conexión del servidor!</strong> Verifique su conexión a internet e intente nuevamente.');
                    }
                });
                return deferred.promise;
            },
            saveConfigurationOrder:function(objConfiguration){
                var deferred = $q.defer();

                //Preparar arrary de lectores
                let arraryLectores = [];
                if(objConfiguration.qPay){
                    let arrayLec = (objConfiguration.arrayLectores) ? Object.keys(objConfiguration.arrayLectores) : [];
                    for(var i=0;i<arrayLec.length;i++){
                        if(objConfiguration.arrayLectores[arrayLec[i]]){
                            arraryLectores.push(arrayLec[i]);
                        }
                    }
                }

                
                let cont = {
                    "status": (objConfiguration.active)?true:false,
                    "costoEnvio": objConfiguration.costo,
                    "tiempoEntrega": objConfiguration.tiempoEntrega,
                    "cobroTarjeta": (objConfiguration.qPay) ? true : false,
                    "lectores": (objConfiguration.qPay) ? arraryLectores : []
                };

                $cifradoService.cifrar(JSON.stringify(cont),infoService.key).then(
                    function (contCifrado) {
                        deferred.resolve(contCifrado);
                    }
                ).catch(function (err) {
                    console.error(err);
                    deferred.reject(err);
                });
                               
                return deferred.promise;
            },
            getOrderCont:function(history, option){
                var deferred = $q.defer();
                if(history !== undefined){
                    let cont = {
                        "historial": history,
                        "opcion": option
                    };
    
                    $cifradoService.cifrar(JSON.stringify(cont),infoService.key).then(
                        function (contCifrado) {
                            deferred.resolve(contCifrado);
                        }
                    ).catch(function (err) {
                        console.error(err);
                        deferred.reject(err);
                    });
                }else{
                    deferred.reject("Faltan parametros para obtener los pedidos");
                }
                               
                return deferred.promise;
            },
            getOrderByIdCont:function(idOrder){
                var deferred = $q.defer();
                if(idOrder !== undefined){
                    let cont = {
                        "idPedido": idOrder
                    };
    
                    $cifradoService.cifrar(JSON.stringify(cont),infoService.key).then(
                        function (contCifrado) {
                            deferred.resolve(contCifrado);
                        }
                    ).catch(function (err) {
                        console.error(err);
                        deferred.reject(err);
                    });
                }else{
                    deferred.reject("Faltan parametros para obtener los pedidos");
                }
                               
                return deferred.promise;
            },
            changeStatusOrderCont:function(idPedido, idStatus, idTipoPago){
                var deferred = $q.defer();
                if(idPedido !== undefined && idStatus !== undefined){
                    let cont = {
                        "idPedido": idPedido,
                        "idStatus": idStatus,
                        "idTipoPago":idTipoPago
                    };
    
                    $cifradoService.cifrar(JSON.stringify(cont),infoService.key).then(
                        function (contCifrado) {
                            deferred.resolve(contCifrado);
                        }
                    ).catch(function (err) {
                        console.error(err);
                        deferred.reject(err);
                    });
                }else{
                    deferred.reject("Faltan parametros para obtener los pedidos");
                }
                               
                return deferred.promise;
            },
            updateOrderCont:function(objOrder,idStatus = 3){
                var deferred = $q.defer();
                if(objOrder && objOrder.idPedido && objOrder.productos && objOrder.productos.length > 0){
                    //Preparando productos
                    let arrayProd = [];
                    for (let index = 0; index < objOrder.productos.length; index++) {
                        let itemProd = {
                            "prodId": objOrder.productos[index].idProd,
                            "precio": objOrder.productos[index].precio,
                            "cantidad": objOrder.productos[index].cantidad,
                            "total": objOrder.productos[index].precio * objOrder.productos[index].cantidad,
                        }
                        arrayProd.push(itemProd);
                        
                    }
                    //Validar array de productos
                    if(arrayProd.length==0){
                        deferred.reject("No fue posible procesar los productos");
                    }else{
                        let cont = {
                            "idPedido": objOrder.idPedido,
                            "idStatus": idStatus,
                            "subtotal": Number.parseFloat(objOrder.subtotal).toFixed(2),
                            "comision": objOrder.comision,
                            "descuento": objOrder.descuento,
                            "total": Number.parseFloat(objOrder.total).toFixed(2),
                            "productos": arrayProd
                        };
        
                        $cifradoService.cifrar(JSON.stringify(cont),infoService.key).then(
                            function (contCifrado) {
                                deferred.resolve(contCifrado);
                            }
                        ).catch(function (err) {
                            console.error(err);
                            deferred.reject(err);
                        });
                    }
                }else{
                    deferred.reject("Faltan parametros para obtener los pedidos");
                }
                               
                return deferred.promise;
            },
            inviteO2goCont:function(cellphone){
                var deferred = $q.defer();
                if(cellphone && cellphone.length == 10){
                    let cont = {
                        "celular": cellphone
                    };
    
                    $cifradoService.cifrar(JSON.stringify(cont),infoService.key).then(
                        function (contCifrado) {
                            deferred.resolve(contCifrado);
                        }
                    ).catch(function (err) {
                        console.error(err);
                        deferred.reject(err);
                    });
                }else{
                    deferred.reject("No es un numero valido");
                }
                               
                return deferred.promise;
            },
            getSyncCont: function (versionVentas, versionInventarios) {
                let deferred = $q.defer();
                if (versionVentas && versionInventarios >= 0) {
                    let cont = {
                        "tienda": parseInt(infoService.idTienda),
                        "versionVentas": versionVentas,
                        "versionInventarios":versionInventarios
                    };

                    $cifradoService.cifrar(JSON.stringify(cont), infoService.key).then(
                        function (contCifrado) {
                            deferred.resolve(contCifrado);
                        }
                    ).catch(function (err) {
                        console.error(err);
                        deferred.reject(err);
                    });
                } else {
                    deferred.reject("No es un numero valido");
                }
                return deferred.promise;
            },
            getSyncMovInvCont: function (arrayInventary) {
                let deferred = $q.defer();
                if (arrayInventary) {
                    let cont = {
                        "tienda": parseInt(infoService.idTienda),
						"inventario": arrayInventary
                    };

                    $cifradoService.cifrar(JSON.stringify(cont), infoService.key).then(
                        function (contCifrado) {
                            deferred.resolve(contCifrado);
                        }
                    ).catch(function (err) {
                        console.error(err);
                        deferred.reject(err);
                    });
                } else {
                    deferred.reject("No es un numero valido");
                }
                return deferred.promise;
            },
            callServiceGeneral:function(peticion, datos,timeout = 0) {
                var deferred = $q.defer();
                $.ajax({
                    url: peticion,
                    timeout:timeout,
                    method: "POST",
                    type: 'POST',
                    data: datos,
                    dataType: "JSON",
                    crossDomain: true,
                    beforeSend: function(xhr, settings) {
                        xhr.setRequestHeader("Content-Type", "application/json");
                        xhr.setRequestHeader("Accept", "application/json");
                        console.log("loading Servicio Web ....");
                    }
                }).always(function(xhr, status) {
                    console.log("Terminado, Servicio Web ....");
                }).fail(function(xhr, status, error) {
                    deferred.reject('<strong>¡Error!</strong> Verifique su conexión a internet e intente nuevamente.');
                }).done(function(data, status, xhr) {
                    console.log(data);
                    console.log(status);
                    console.log(xhr);
                    if (data != null && data != "") {
                        try {
                            deferred.resolve(data);
                        } catch (err) {
                            deferred.reject('<strong>¡Error!</strong> La respuesta del servidor genero un error, intente nuevamente.');
                        }
                    } else {
                        deferred.reject('<strong>¡Error en la conexión del servidor!</strong> Verifique su conexión a internet e intente nuevamente.');
                    }
                });
                return deferred.promise;
            }
        };
    }]).factory('$cifradoService',['$rootScope','$q',function($rootScope, $q){
        return{
            cifrar:function(cadena,key) {
                var deferred = $q.defer();
                encriptacionVM.encriptar([cadena, key, 
                    function(cifrado) {
                        deferred.resolve(cifrado);
                    },
                    function(err) {
                        deferred.reject("Error al cifrar cadena: " + err);
                    }, null]);
                return deferred.promise;
            },
            decifrar:function(cadena,key) {
                var deferred = $q.defer();
                encriptacionVM.desencriptar([cadena, key, 
                    function(descifrado) {
                        deferred.resolve(descifrado);
                    },
                    function(err) {
                        deferred.reject("Error al descifrar cadena: " + err);
                    }, null]);
                return deferred.promise;
            }
        };
    }]);

angular.module('app.scan', [])
    .factory('$scanCB', function ($rootScope) {
        return {
            scanCode: function (callbackSuccess, callbackError, params) {
                if (params.isActiveScandit) {
                    return this.scanPicker(callbackSuccess, callbackError, params);
                } else {
                    Plugin_Alert.controlVol([{vol:100,type:3}],function(a){console.log(a)},function(a){console.log(a)});
                    return this.scanSecond(callbackSuccess, callbackError, params);
                }
            },
            scanPicker: function (cbSuccess, cbError, params) {
                picker.continuousMode = true;
                if (!params.continuousMode) {
                    picker.continuousMode = false;
                }
                var scanPickerElement = this;
                picker.show(function (a) {
                    picker.pauseScanning();
                    var scancode = a.newlyRecognizedCodes[a.newlyRecognizedCodes.length - 1].data;
                    scancode = scancode.trim();
                    if(scancode){
                        if (params.continuousMode) {
                            setTimeout(function () {
                                picker.resumeScanning();
                            }, 800);
                        }
                        cbSuccess(scancode);
                    }else{
                        picker.continuousMode = false;
                        cbError();
                    }
                }, function () {
                    picker.continuousMode = false;
                    cbError();
                }, function (error) {
                    if(error !== "Close"){
                        console.warn("Se escanea con segundo escaner");
                        picker.continuousMode = false;
                        scanPickerElement.scanSecond(cbSuccess, cbError, params);
                    }
                });
                picker.startScanning();
                return null;
            },
            scanSecond: function (cbSuccess, cbError, params) {
                var settings = cordova.plugins.scanner.getDefaultSettings();
                var scanPickerElement = this;
                var beepObj = new Audio('res/wav/beep.wav');
                beepObj.addEventListener("ended", function(a){console.log(a)});
                cordova.plugins.scanner.startScanning(
                    function (p_Result) {
                        if (p_Result) {
                            cbSuccess(p_Result);
                            if (params.continuousMode) {                                
                                let waitingTime = 0;
                                //Si es iOS hace pausa
                                //if($rootScope.isiOS){
                                    waitingTime = 200;
                                //}
                                beepObj.play();
                                setTimeout(function(){
                                    scanPickerElement.scanSecond(cbSuccess, cbError, params);
                                },waitingTime);                                
                            }
                        } else {
                            cbError();
                        }
                    },
                    function(err){
                        cbError(err);
                    },
                    settings
                );
                return null;
            }
        };
    });