'use strict';

/*
*   Modulo para gestionar la sincronización de información
*/
angular.module('app.sync', [])
    .factory('$sync',['$rootScope','$q','$privateSync',function($rootScope, $q,$privateSync){
        return{
            /*
            * Inserta el objeto en la tabla de Sincronizacion
            * @param object Objeto a sincronizar que se guardara como cadena
            * @param type Identificador del tipo de objeto a sincronizar
            * @param uniqueKey Identificador único del objeto a sincronizar
            * @return Promesa que indica OK en caso de guardar correctamente el registro
            */
            insertObject:function(object, type, uniqueKey){
                var deferred = $q.defer();                
                console.log("Sync.insertObject","Inicia la función.");   
                
                //Validar datos de entrada.
                if(object && type && uniqueKey){
                    //El campo Timestamp debe ser la llave única.
                    var objSinc = {
                        type: type,
                        timestamp: uniqueKey,
                        object: JSON.stringify(object)
                    };      
                    if(dbSql != null){
                        console.log("Sync.insertObject","Objeto dbSql válido.");
                        dbSql.insert("Synchronization", objSinc, function(){
                            deferred.resolve("OK");
                        },function(err){
                            deferred.reject("Error al insertar en base de datos");
                        });                        
                    }else{
                        deferred.reject("Sin acceso a base de datos.");
                    }                  
                    return deferred.promise;
                }else{
                    deferred.reject("Parametros incorrectos.");
                }
                return deferred.promise; 
            },
            sendSync:function(){     
                var deferred = $q.defer();           
                console.log("Sync.sendSync","Inicia la función.");

                //Consulta de operaciones pendientes por enviar
                if(dbSql != null){    
                    
                    $privateSync.getTransacciones('BillPocket').then(
                        function(rs){
                            let arrayTransacciones = [];

                            if(rs.rows.length > 0){
                                for (var i = 0; i < rs.rows.length; i++){
                                    var object_trans=JSON.parse(rs.rows.item(i).object);
                                    arrayTransacciones.push(object_trans);
                                }
                            
                                $privateSync.getParam().then(
                                    function (paramCifrado) {

                                        $privateSync.getContent('BPK',2,arrayTransacciones).then(
                                            function (contentCifrado) {
                                                var successTransaction = function(objService){
                
                                                    var transactionSuccess = function(response){
                                                        //Procesa la respuesta
                                                        if(response){
                                                            console.log("response",JSON.stringify(response));
                                                            let object_response = JSON.parse(response);
                                                            if(object_response && object_response.BillPocket.length > 0){
                                                                let dinamicCondition = "";
                                                                let parameters = [];
                                                                //Se itera el resultado
                                                                for(let cont=0; object_response.BillPocket.length > cont; cont++ ){
                                                                    if(object_response.BillPocket[cont].guardada){
                                                                        parameters.push(object_response.BillPocket[cont].identifier);
                                                                        if(dinamicCondition.length == 0 ){
                                                                            dinamicCondition = "?";
                                                                        }else{
                                                                            dinamicCondition = dinamicCondition + ",?";
                                                                        }
                                                                        
                                                                    }
                                                                }
                                                                
                                                                //Elimina los registros que se subieron correctamente
                                                                if(parameters.length > 0){
                                                                    parameters.push('BillPocket');
                                                                    var condition = " timestamp in (" + dinamicCondition  + ") AND type = ?";
                                                                    dbSql.deleteRow("Synchronization",condition,parameters, 
                                                                        function(){
                                                                            deferred.resolve("Movimientos pendientes enviados");
                                                                        },
                                                                        function(err){
                                                                            deferred.reject(err);
                                                                        }
                                                                    );
                                                                }else{
                                                                    deferred.reject("Movimientos no respaldados en el servidor");
                                                                }
                                                            }else{
                                                                deferred.reject("Sin respuesta correcta del servidor: " +response);
                                                            }
                                                        }else{
                                                            deferred.reject("Sin respuesta correcta del servidor");
                                                        }
                                                    };
                    
                                                    if(objService.response.error && objService.response.error != "false"){
                                                        failFunction("¡Error "+objService.response.idError+"! "+objService.response.msg);
                                                    } else {
                                                        desencriptarThread(objService.response.msg,transactionSuccess, failFunction, null, null, infoService.key);
                                                    }
                                                }

                                                var failFunction = function(err){
                                                    console.error(err);
                                                    deferred.reject(err);
                                                }
                    
                                                var request = {"request":
                                                    {
                                                        "param" : paramCifrado,
                                                        "cont" : contentCifrado
                                                    }
                                                };
                                                console.log("servicioPOSTBillPocket",JSON.stringify(request));
                                                servicioPOSTBillPocket(JSON.stringify(request), successTransaction, failFunction, "BillPocket");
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
                            }else{
                                deferred.resolve("Sin Movimientos");
                            }
                        }
                    ).catch(function (err) {
                        console.error(err);
                        deferred.reject(err);
                    });
                    
                }else{
                    deferred.reject("Sin acceso a la base de datos");
                }

                return deferred.promise;
		    }
        }
    }]).factory('$privateSync',['$rootScope','$q',function($rootScope, $q){
        return{
            getTransacciones:function(type) {
                var deferred = $q.defer();
                
                var arrayColumns=["*"];
                var condition="type = '" + type + "'";
                var arrayData = [];

                dbSql.selectRows("Synchronization", arrayColumns, condition, arrayData, 
                    function(tx, rs) {
                        deferred.resolve(rs);
                    },
                    function(err) {
                        deferred.reject("Error al consultar tabla de Synchronization: " + err);
                    });
                return deferred.promise;
            },
            getParam:function() {
                var deferred = $q.defer();
                var param = {
                    "idUsuario" : parseInt(idTienda),
                    "idUsuarioOrigen":parseInt(infoService.idUsuarioOrigen),
                    "idDisp" : String(infoService.macAddress),
                    "idTransaction":String(generateIdTransaction(infoService.idUsuarioOrigen)),
                    "cifrado": true,
                    "idApp" : infoService.idAppMovil,
                    "appVersion" : infoService.versionApp,
                    "versionBD":String(versionComisiones),
                    "macAddress": String(infoService.macAddress)
                };

                encriptarThread(JSON.stringify(param),
                    function(paramCifrado) {
                        deferred.resolve(paramCifrado);
                    },
                    function(err) {
                        deferred.reject("Error al cifrar el param: " + err);
                    },null,null,passphrase);
                return deferred.promise;
            },
            getContent:function(type,idTipoPago,billPocket = null) {
                var deferred = $q.defer();
                var cont = 	{
                    "transaccion": {
                        "infoTransaccion": {
                            "type":type,
                            "idTipoPago":idTipoPago,
                            "idTransSwitch": generateIdTransaction(infoService.idUsuarioOrigen)
                        }
                    }
                }
                //Agrega los datos de BillPocket
                if(billPocket){
                    cont.transaccion.billPocket = billPocket;
                }
                encriptarThread(JSON.stringify(cont),
                    function(contentCifrado) {
                        deferred.resolve(contentCifrado);
                    },
                    function(err) {
                        deferred.reject("Error al cifrar el content: " + err);
                    },null,null,infoService.key);
                return deferred.promise;
            }
        };
    }]);