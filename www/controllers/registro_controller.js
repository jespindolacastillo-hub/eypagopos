app.controller('registroController', function ($scope, $location, $rootScope, $timeout, factoryExample, factoryCatalog, factoryDownload, UsuariosService, interceptorService, $geolocation, $modalVM, $recursosVM, $q) {
  $rootScope.isRegistro = false;
  $rootScope.existsUser = false;
  $scope.viewValidacion = true;
  $scope.viewRegistro = false;
  $scope.registro = {};
  $scope.registro.viewPass = false;
  $scope.validatePhone = true;
  $scope.showinputInvitacion = true;
  $scope.existUser = false;
  var shake = new Shake(300);

  window.shouldRotateToOrientation = function (degrees) {
    return true;
  }

  $rootScope.direccion = $location.path();
  $rootScope.device = null;

  $scope.modalSerie = function () {
    $('#modal-serie').modal('show');
  }

  $scope.closeSerie = function () {
    $('#modal-serie').modal('hide');
  }

  $scope.registrado = function () {
    $rootScope.registroDone = true;
    $location.path("/");
  }

  document.addEventListener("deviceready", readyDeposit, false);

  function readyDeposit() {

    $(".btn_head").click(function () {
      if ($(this).attr("btn") == "false") {
        $(this).attr("btn", "true");
        $(".content_" + $(this).attr("numberDiv")).slideUp();
      } else {
        $(".body_form").attr("btn", "true").slideUp();
        $(this).attr("btn", "false");
        $(".content_" + $(this).attr("numberDiv")).slideDown();
      }

    });

    addTagUrbanAirShip("firstOpenAdd");

    console.log("PERMISOS");
    //PEDIR PERMISOS
    var permisosAndroid = null;
    if (device.platform == "Android" && device.platform == "android") {
      if (!$rootScope.isTPV) {
        var permissions = cordova.plugins.permissions;

        //READ_PHONE_STATE
        var permisosPhoneState = function () {
          permissions.hasPermission(permissions.READ_PHONE_STATE, function (status) {
            if (!status.hasPermission) {
              permissions.requestPermission(permissions.READ_PHONE_STATE, permisosCallPhone, permisosCallPhone);
            }
          });
        }
      }
    }

  };

  $scope.verificarRegistro = function () {

    //Verificar si ya se a registrado
    if (dbSql != null) {

      //CALLBACK SUCCESS - que consulta registros en bd para obtener usuarios.
      var functionSuccess = function (tx, rs) {
        //Valida que existan usuarios.
        if (rs.rows.length > 0) {
          $scope.existUser = true;
        } else {
          $scope.existUser = false;
        }
        if (!$scope.$$phase) $scope.$apply();
        console.log('$scope.verificarRegistro $scope.existUser', $scope.existUser);
      };

      //CALLBACK ERROR - query para consulta de usuario
      var functionError = function (error) {
        $scope.errorLogin('<strong>¡Error!</strong> No se logro procesar los datos.');
      };

      dbSql.makeInDB("select * from tb_usuarioVM as t1 inner join tb_tiendas_usuario as t2 on (t1.id = t2.id)", [], functionSuccess, functionError);
    } else {
      $scope.errorLogin('<strong>¡Error!</strong> No se cargo la BD.');
    }
  };

  $scope.verificarRegistro();

  /**
   * Función para verificar si los datos los toma de la tabla o de un servicio
   */
  $scope.startLogin = function () {
    /*Valores por default TEST*/
    navigator.vibrate(50);
    var bndExistsUser = false;
    var userLogin = {};
    var bnd = true;
    if ($scope.lTienda == "" || $scope.lTienda == null) {
      shake.doShake("nTienda");
      bnd = false;
    }
    if ($scope.lUsr == "" || $scope.lUsr == null) {
      shake.doShake("nUsuario");
      bnd = false;
    }
    if ($scope.lPin == "" || $scope.lPin == null) {
      shake.doShake("nPin");
      bnd = false;
    }
    if ($scope.lUsr && String($scope.lUsr) != "")
      $scope.lUsr = String($scope.lUsr).toLowerCase();



    if (bnd) {
      $scope.processingLogin();
      //Verificar si ya se a registrado
      if (dbSql != null) {
        var searchSQL = "select * from tb_usuarioVM as t1 inner join tb_tiendas_usuario as t2 on (t1.id = t2.id)";
        var arrayData = [];
        //CALLBACK SUCCESS - que consulta registros en bd para obtener usuarios.
        var functionSuccess = function (tx, rs) {
          //Valida que existan usuarios.
          if (rs.rows.length > 0) {
            //CALLBACK SUCCESS - que encripta el usuario ingresado
            var fSuccess = function (dataEncripted) {
              //recorrer todos los usuarios para ver que no inregrese con otra tienda.
              for (var i = 0; i < rs.rows.length; i++) {
                if (dataEncripted[1] != rs.rows.item(i).tiendaId) {
                  $rootScope.existsTienda = false;
                  break;
                } else {
                  $rootScope.existsTienda = true;
                }
              }

              // validar que intente registrarse con la misma tienda.
              if ($rootScope.existsTienda) {
                //recorrer todos los usuarios que existen en la tabla.
                for (var i = 0; i < rs.rows.length; i++) {
                  if (dataEncripted[0] === rs.rows.item(i).usuario) {
                    userLogin = rs.rows.item(i);
                    bndExistsUser = true;
                    //console.warn(userLogin);

                    $rootScope.existsUser = true;
                    break;
                  }
                }


                if (bndExistsUser) {
                  //Callback success para desencriptar usuario
                  var fSuccessD = function (respArray, infoD) {
                    var usrInf = null;
                    $rootScope.usrInf = {};
                    var usrInf = {
                      "id": userLogin.id,
                      "usuario": infoD.usuario,
                      "pin": infoD.pin,
                      "nombre": respArray[0],
                      "paterno": respArray[1],
                      "materno": respArray[2],
                      "cipherKey": infoD.cipherKey
                    };
                    infoService.usuario = respArray[3];
                    $rootScope.usrInf = usrInf;
                    $scope.Firstlogin(usrInf);
                    //$scope.getServiceLoginInfo($scope.lTienda, $scope.lUsr, $scope.lPin);

                    delete $scope.lPin;
                  }

                  //callback error para descriptar usuario.
                  var fErrorD = function () {
                    $scope.errorLogin('<strong>¡Error!</strong> No se logro procesar los datos.');
                  };

                  var infoObjectD = {};
                  infoObjectD.usuario = userLogin.usuario;
                  infoObjectD.pin = userLogin.pin;
                  infoObjectD.cipherKey = userLogin.cipherKey;
                  var arrayData = [userLogin.nombre, userLogin.paterno, userLogin.materno, userLogin.usuario];
                  desencriptarThread(arrayData, fSuccessD, fErrorD, infoObjectD);

                } else {
                  $rootScope.existsUser = false;
                  $scope.getServiceLoginInfo($scope.lTienda, $scope.lUsr, $scope.lPin);
                  delete $scope.lPin;
                  //$scope.errorLogin('<strong>¡Error!</strong> Los datos son incorrectos.');
                }

              } else {
                $scope.errorLogin('<strong>¡Error!</strong> El dispositivo ya esta asociado con otra tienda.');
              }
            };

            //CALLBACK ERROR - que encripta el usuario ingresado
            var failFunction = function () {
              $scope.errorLogin('<strong>¡Error!</strong> No se logro procesar los datos.');
            };
            var arrayData = [$scope.lUsr, $scope.lTienda];
            encriptarThread(arrayData, fSuccess, failFunction);

          } else {
            $rootScope.existsUser = false;
            $scope.getServiceLoginInfo($scope.lTienda, $scope.lUsr, $scope.lPin);
            delete $scope.lPin;
          }
        };

        //CALLBACK ERROR - query para consulta de usuario
        var functionError = function (error) {
          $scope.errorLogin('<strong>¡Error!</strong> No se logro procesar los datos.');
        };

        dbSql.makeInDB(searchSQL, arrayData, functionSuccess, functionError);
        //dbSql.selectRows("tb_usuarioVM", arrayColumns, condition, arrayData, functionSuccess);
      } else {
        $scope.errorLogin('<strong>¡Error!</strong> No se cargo la BD.');
      }
    }
  }

  /**
   *	Función para iniciar Session
   **/
  $scope.Firstlogin = function (usrInf) {
    if (usrInf != null) {
      var fSuccess = function (respArray) {
        if (String(respArray[0]) === String(usrInf.pin)) {
          delete $scope.lPin;
          /*Cambiar bandera de session SQLite*/
          var arrayColumns = ["*"];
          var condition = "tiendaId = ?";
          var arrayData = [respArray[1]];
          var functionSessionStore = function (tx, rs) {
            if (rs.rows.length > 0) {
              var fSuccessD = function (respArray) {
                //Poner valores menu
                $rootScope.nombreMacario = respArray[1];
                $rootScope.aliasDispositivoMacario = $scope.lTienda;
                // rs.rows.item(i).
                datasTest = {
                  openSession: true
                };
                var arrayCondition = ["id = ?"];
                var arrayDataCondition = [usrInf.id];//[rs.rows.item(0).id];
                var functionSuccessSaveSession = function () {
                  // appD00Id = usrInf.appd00Id;
                  startSaveSession = null;
                  $rootScope.functionLoadApp();
                };
                dbSql.updateRows("tb_tiendas_usuario", datasTest, arrayCondition, arrayDataCondition, functionSuccessSaveSession);
              };
              var fErrorD = function (resp) {
                $scope.errorLogin(resp);
              }
              console.log("registro_controller", ".:desencriptarThread:.");
              var arrayData = [rs.rows.item(0).tiendaId, rs.rows.item(0).establecimiento];
              desencriptarThread(arrayData, fSuccessD, fErrorD);
            } else {
              $scope.errorLogin('<strong>¡Error!</strong> Los datos son incorrectos.');
            }
          };
          dbSql.selectRows("tb_tiendas_usuario", arrayColumns, condition, arrayData, functionSessionStore, $scope.errorLogin);
        } else {
          $scope.errorLogin('<strong>¡Error!</strong> Los datos son incorrectos.');
        }
      };
      var fError = function (contEncripter) {
        $scope.errorLogin('<strong>¡Error!</strong> No se logro procesar los datos.');
      };
      var arrayData = [$scope.lPin, $scope.lTienda];
      encriptarThread(arrayData, fSuccess, fError);

    } else {
      $scope.errorLogin('<strong>¡Error!</strong> Los datos son incorrectos.');
    }

  }

  /**
   * Función error Login
   **/
  $scope.errorLogin = function (msgError) {
    $scope.messageShow(msgError);
    $scope.lPin = null;
    $scope.$apply();
    $scope.endProcessingLogin();
    try {
      shake.doShake("nTienda");
      shake.doShake("nUsuario");
      shake.doShake("nPin");
    } catch (error) {
      console.log("No existen los inputs");
    }
  };

  /*
   *	Consultar la vista Cliente para obtener la información en un objeto
   */

  $scope.getServiceLoginInfo = function (idTienda, usuario, pass, authentication = "", retryCode = false) {
    console.log("getServiceLoginInfo");
    if (tokenPushNotification != "") {
      //CALLBACK SUCCESS - obtener mac addrees del dispositivo.
      var continueLogin = function (idTienda, usuario, pass, macAddress) {
        console.log("funcion continueLogin: ", macAddress);
        var alias = "";
        if (device) {
          if (device.model != "unknown")
            alias = device.model; //+" "+device.version+" "+device.platform;
          else
            alias = device.serial;
        }
        var objectPapams = {
          "usuarioMovil": parseInt(idTienda), // id de tienda
          "usuario": usuario, //cajero admin
          "pass": pass, //cajero admin
          "Alias": alias, //nombre para identificar dipositivo
          "serie": macAddress, //numero de serie del dispositivo a registrar
          "token": tokenPushNotification, //generado por Manu para Push Notification
          "autenticacion": authentication,
          "idApp": idAppMovil,
          "versionApp": versionApp
        };
        var infoObject = {};
        //CALLBACK SUCCESS - al encriptar informacion para enviar peticion
        var fSuccess = function (objectPapamsEncripter, info) {

          var objectUser = {
            "request": {
              "param": objectPapamsEncripter,
              "@xmlns": "http://xml.netbeans.org/schema/entryAppD00RegistrolSchema"
            }
          };
          //CALLBACK SUCCESS - servicio de registro
          var successService = function (resp) {
            $scope.serviceTokenProccess = false;
            var x2js = new X2JS();
            var objService = JSON.parse(x2js.xml_str2json(new XMLSerializer().serializeToString(resp)).response); //JSON.parse(JSON.stringify(x2js.xml_str2json(new XMLSerializer().serializeToString(resp))));
            //Verificar error en el servicio
            if (objService.response.error && objService.response.error != "false") {
              $scope.errorLogin('<strong>¡Error ' + objService.response.idError + '!</strong> ' + objService.response.descripcionError);
            } else {
              //CALLBACK SUCCESS - desencriptar mensaje de respuesta del servicio de registro.
              var fSuccessD = function (registroRespDese, infoD) {
                //Verificar error en el login
                var registroResp = JSON.parse(registroRespDese);
                if (registroResp.error.error && registroResp.error.error != "false") {
                  if (registroResp.error.idError == 320) {
                    $scope.serviceToken = {};
                    $scope.serviceToken.idTienda = idTienda;
                    $scope.serviceToken.usuario = usuario;
                    $scope.serviceToken.pass = pass;
                    $rootScope.blockBackkeyDown = true;
                    $scope.initCountRetryCode();
                    $('#verificateLoginSecurity').modal({
                      "backdrop": "static"
                    }).on('hidden.bs.modal', function () {
                      $rootScope.blockBackkeyDown = false;
                      $scope.serviceToken = {};
                    });
                    $("#modalLoading").modal('hide');
                  } else {
                    $scope.errorLogin('<strong>¡Error ' + registroResp.error.idError + '!</strong> ' + registroResp.error.descripcionError);
                  }
                } else {
                  if (authentication != "" && $('#verificateLoginSecurity').hasClass('in') && !retryCode) {
                    $('#verificateLoginSecurity').modal('hide');
                  }
                  //Variables de infoRed
                  if (registroResp.idRed && registroResp.noNivel) {
                    let objRed = {
                      idRed: registroResp.idRed,
                      noNivel: registroResp.noNivel
                    }
                    localStorage.setItem('infoRed', JSON.stringify(objRed));
                  }


                  firebase.database().ref("Tiendas/" + registroResp.storeList.tiendaId + "/configuraciones/sesiones/appd00/devices/" + registroResp.id).set($recursosVM.formatDatetoString(new Date(), 'yyyy-mm-dd hh:mm:ss'));
                  //CALLBACK SUCCESS - encriptar informacion de usuario para guardar en bd.
                  var fSuccessD2 = function (respArrayEncript) {
                    //el usuario ya existe en bd.
                    if ($rootScope.existsUser) {

                      //CALLBACK SUCCESS - descriptar cipherKey de usuario.
                      var fSuccessD3 = function (respDes) {
                        console.log("cipherKey ", respDes);
                        infoService.key = respDes;
                        //CALLBACK SUCCESS - ACTUALIZAR REGISTROS EN TB_USUARIOVM.
                        var updateKeySucesss = function () {
                          $scope.Firstlogin($rootScope.usrInf);
                        }

                        //CALLBACK ERROR - ACTUALIZAR REGISTROS EN TB_USUARIOVM.
                        var updateKeyError = function () {
                          $scope.errorLogin('<strong>¡Error!</strong> al guardar registro, borrar datos y volver a intentar registrarte.');
                        }

                        var data = {};
                        data.cipherKey = registroResp.cipherKey;

                        dbSql.updateRows("tb_usuarioVM", data, [], [], updateKeySucesss, updateKeyError);
                      };

                      //CALLBACK ERROR - descriptar cipherKey de usuario.
                      var fErrorD3 = function () {
                        $scope.errorLogin('<strong>¡Error!</strong> al procesar información de seguridad.');
                        console.log("No se pudo guardar la llave");
                      };

                      desencriptarThread(registroResp.cipherKey, fSuccessD3, fErrorD3);

                    } else {
                      var pinEncripter = respArrayEncript[0];
                      //LLenar servicios.
                      $rootScope.PermisoPerfil = (infoService.usuarioCajero) ? false : true;

                      var objUser = {
                        usuario: respArrayEncript[1],
                        pin: pinEncripter,
                        nombre: respArrayEncript[2],
                        paterno: respArrayEncript[3],
                        materno: respArrayEncript[4],
                        appd00Id: respArrayEncript[5],
                        alias: respArrayEncript[6],
                        cipherKey: registroResp.cipherKey,
                        mac_address: macAddress
                      };

                      var objTiendas = null;
                      if (Array.isArray(registroResp.storeList))
                        var objTiendas = registroResp.storeList;
                      else
                        var objTiendas = new Array(registroResp.storeList);

                      var arrayObjectsTiendas = [];
                      var booleanObjectAll = false;
                      // var totalIndexInfo = objTiendas.length;

                      // for (var key in objTiendas) {
                      var booleanObject = false;
                      // if (!objTiendas.hasOwnProperty(key)) continue;
                      var objData = objTiendas[0]; //objTiendas[key]
                      if (String(objData.tiendaId) == String($scope.lTienda)) {
                        booleanObject = true;
                        booleanObjectAll = true;
                        //Poner titulo al menu
                        $rootScope.nombreMacario = objData.establecimiento;
                        $rootScope.aliasDispositivoMacario = objData.tiendaId;
                      }

                      var saveObject = {
                        tiendaId: objData.tiendaId,
                        openSession: booleanObject,
                        socialPass: objData.socialPass,
                        establecimiento: objData.establecimiento
                      };

                      var arrayData = [objData.tiendaId, objData.establecimiento]; //array para encriptar

                      //Ver si es un cajero
                      var arrayCajeros = null;
                      if (Array.isArray(registroResp.cajero))
                        arrayCajeros = registroResp.cajero;
                      else
                        arrayCajeros = new Array(registroResp.cajero);


                      if (arrayCajeros.length > 0) {
                        for (var i = 0; i < arrayCajeros.length; i++) {
                          var objCajero = arrayCajeros[i];
                          if (objCajero.usuario && objCajero.usuario !== "") {
                            var successEncriptUserCajeroTab = function (dataEncriptCajeroUser) {
                              infoService.usuarioCajero = objCajero.usuario;
                              $rootScope.PermisoPerfil = (infoService.usuarioCajero) ? false : true;
                              objUser.usuarioCajero = dataEncriptCajeroUser[0];
                              objUser.pin = objCajero.contrasenia;
                              arrayData.push(objCajero.usuario);
                              // arrayData.push(objCajero.contrasenia);
                              var arrayName = String(objCajero.nombre).split(" ");
                              arrayData.push(((arrayName[0] && arrayName[0] !== "") ? arrayName[0] : "Sin Dato"));
                              arrayData.push(((arrayName[1] && arrayName[1] !== "") ? arrayName[1] : "Sin Dato"));
                              arrayData.push(((arrayName[2] && arrayName[2] !== "") ? arrayName[2] : "Sin Dato"));

                              //Guardar registros adicionales del cajero
                              var successEncriptUserCajero = function (dataEncriptCajero, dataCaj) {
                                var usuarioCajeros = {
                                  usuario: dataEncriptCajero[0],
                                  nombre: dataEncriptCajero[1],
                                  contrasenia: dataCaj.contrasenia,
                                  correo: dataEncriptCajero[2],
                                  celular: dataEncriptCajero[3],
                                  rol: dataCaj.rol,
                                  movil_id: dataCaj.movil_id,
                                  alias_movil: dataEncriptCajero[4],
                                  estatus_usuario: dataCaj.estatus_usuario,
                                  estatus_sesion: dataCaj.estatus_sesion,
                                  mac_adress: dataEncriptCajero[5],
                                };
                                var successSaveUsuarioCajero = function () {
                                  //SESSION - GUARDAR KEY DE SESSION
                                  UsuariosService.saveSessionKey(objCajero.claveSesion);
                                };
                                dbSql.insertOrReplaceRow("tb_usuarios", usuarioCajeros, successSaveUsuarioCajero);
                                //    //Save data user
                                if (objCajero.accesos) {
                                  var objAccessos = objCajero.accesos;
                                  arrayUpdate = [];
                                  arrayInsert = [];
                                  for (var i in objAccessos) {
                                    arrayUpdate.push({
                                      ESTATUS: (objAccessos[i] === true)
                                    });
                                    arrayInsert.push({
                                      usuario: dataEncriptCajero[0],
                                      id_modulo: i,
                                      ESTATUS: (objAccessos[i] === true)
                                    });
                                  }
                                  var functionRecursiva = function (arrayUpdate, arrayInsert) {
                                    if (arrayUpdate.length > 0) {
                                      var successSaveAccesos = function (st, rs) {
                                        if (rs.rowsAffected > 0) {
                                          arrayUpdate.splice(0, 1);
                                          arrayInsert.splice(0, 1);
                                          functionRecursiva(angular.copy(arrayUpdate), angular.copy(arrayInsert));
                                        } else {
                                          dbSql.insertOrReplaceRow("tb_usuarios_modulos", arrayInsert[0], function () {
                                            arrayUpdate.splice(0, 1);
                                            arrayInsert.splice(0, 1);
                                            functionRecursiva(angular.copy(arrayUpdate), angular.copy(arrayInsert));
                                          });
                                        }
                                      };
                                      dbSql.updateRows("tb_usuarios_modulos", arrayUpdate[0], "usuario = ? AND id_modulo = ?", [arrayInsert[0].usuario, arrayInsert[0].id_modulo], successSaveAccesos);
                                    } else {
                                      //Descargar cajeros
                                      if (!$scope.initInsertCajeros) {
                                        $scope.initInsertCajeros = true;
                                        $rootScope.iniciarListenerFBCajeros(idTienda);
                                      }
                                    }
                                  }//Fin functionRecursiva
                                  functionRecursiva(arrayUpdate, arrayInsert);
                                }
                              }
                              var failEncriptUserCajero = function () {
                                console.log("Encriptacion Cajeros Fallo");
                              }
                              var arrayDataCajeros = [objCajero.usuario, objCajero.nombre, objCajero.correo, objCajero.celular, objCajero.aliasMovil, objCajero.macAdress];
                              var dataObjCajeros = {
                                contrasenia: objCajero.contrasenia,
                                rol: objCajero.rol,
                                movil_id: objCajero.movilId,
                                estatus_usuario: objCajero.statusUsuario,
                                estatus_sesion: objCajero.statusSesion,
                              };
                              encriptarThread(arrayDataCajeros, successEncriptUserCajero, failEncriptUserCajero, dataObjCajeros);
                            }
                          }
                          var failEncriptUserCajeroTab = function () {
                            console.log("Encriptacion Cajeros Fallo");
                          }
                          var arrayDataUserCajero = [objCajero.usuario]; //array para encriptar userCajero
                          encriptarThread(arrayDataUserCajero, successEncriptUserCajeroTab, failEncriptUserCajeroTab);
                        }
                      } else {
                        if (!$scope.initInsertCajeros) {
                          $scope.initInsertCajeros = true;
                          $rootScope.iniciarListenerFBCajeros(idTienda);
                        }
                      }
                      //Finalizar ver si es cajero

                      //CALLBACK SUCCESS - encriptar informacion de usuario
                      var encripterSuccess = function (respArrayEncript, Objindex) {
                        Objindex.tiendaId = respArrayEncript[0];
                        Objindex.establecimiento = respArrayEncript[1];
                        if (respArrayEncript[2] && respArrayEncript[3] && respArrayEncript[4] && respArrayEncript[5] && respArrayEncript[6]) {
                          objUser.usuario = respArrayEncript[2];
                          // objUser.pin = respArrayEncript[3];
                          objUser.nombre = respArrayEncript[3];
                          objUser.paterno = respArrayEncript[4];
                          objUser.materno = respArrayEncript[5];
                          objUser.usuarioCajero = respArrayEncript[2];
                        }

                        arrayObjectsTiendas.push(Objindex);

                        //CALLBACK SUCCESS - GUARDAR REGISTRO EN TB_TIENDAS_USUARIO.
                        var successSaveStore = function () {
                          //CALLBACK SUCCESS - GUARDAR REGISTRO EN TB_USUARIOVM.
                          var LoginComplete = function (ts, rs) {

                            var data = {
                              cipherKey: registroResp.cipherKey
                            };
                            //CALLBACK SUCCESS - ACTUALIZAR REGISTROS EN TB_USUARIOVM.
                            var updateKeySucesss = function () {
                              console.log("Completo objUser");
                              if (booleanObjectAll) {
                                var infoObject = {};
                                infoObject.pn = objUser.pin;
                                infoObject.usuarioCajero = infoService.usuarioCajero;
                                infoObject.userEncripted = objUser.usuario;
                                var arrayData = [objUser.cipherKey, objUser.appd00Id, objUser.alias, objUser.usuario];
                                var verificaRegistro = function () {
                                  if ($rootScope.isRegistro) {
                                    //Agregar Datos Generales a Firebase
                                    $rootScope.isFirstLogin = true;
                                    $location.path("/perfilRegistro");
                                  }
                                  else {
                                    $location.path("/home");
                                  }
                                  if (!$scope.$$phase) $scope.$apply();
                                }
                                $rootScope.addInfoService(arrayData, infoObject, $scope.lTienda, true, verificaRegistro);
                              }
                              else
                                $scope.errorLogin('<strong>¡Error!</strong> Los datos son incorrectos.');
                            }

                            //CALLBACK ERROR - ACTUALIZAR REGISTROS EN TB_USUARIOVM.
                            var updateKeyError = function () {
                              $scope.errorLogin('<strong>¡Error!</strong> al guardar.');
                            }

                            dbSql.updateRows("tb_usuarioVM", data, [], [], updateKeySucesss, updateKeyError);
                          };

                          dbSql.insertArrayRows("tb_usuarioVM", [objUser], LoginComplete);
                        };

                        dbSql.insertArrayRows("tb_tiendas_usuario", arrayObjectsTiendas, successSaveStore);
                        // }
                      };
                      //CALLBACK ERROR - encriptar informacion de usuario
                      var encripterError = function () {
                        console.log("Error al guardar las tiendas");
                        $scope.errorLogin('<strong>¡Error!</strong> No se logro procesar los datos de las tiendas.');
                      };

                      encriptarThread(arrayData, encripterSuccess, encripterError, saveObject);

                      // } //FIN FOR objTiendas
                    }
                  }; //Fin fSuccessD2

                  //CALLBACK ERROR - encriptar informacion de usuario para guardar en bd.
                  var fErrorD2 = function () {
                    $scope.errorLogin('<strong>¡Error!</strong> No se logro procesar los datos.');
                  };

                  var arrayData = [pass, $scope.lUsr, registroResp.nombre, registroResp.paterno, registroResp.materno, registroResp.id, registroResp.alias];
                  encriptarThread(arrayData, fSuccessD2, fErrorD2);

                } //FIN Segundo ELSE
              }; //FIN fSuccessD

              //CALLBACK ERROR - desencriptar mensaje de respuesta del servicio de registro.
              var fErrorD = function () {
                $scope.errorLogin('<strong>¡Error!</strong> No se logro procesar los datos.');
              };

              desencriptarThread(objService.response.msg, fSuccessD, fErrorD);

            } //Fin ELSE objService.response.error
          }; //Fin Function successService
          // successService(resp);
          // var resp = '{"response":{"error":false,"descripcionError":{},"idError":{},"msg":"cGvLCauYXRZmlQQJ2LAFDvH0wknANlGx0QHR39QJjk7S9E2lse1A%2FvDpuDDHx1tKqRJDYZ5%2FEj30RpXAGnNakT8IwEMyOgUQP2RKkuPNBQnnWz4Op5L%2FnEMfUIoEbLtNYvKJHEiFJx3rvJu%2BGjIPYm8pohiuTlMOwm2KcbA4Fg6XTmwGnl84DvCDovvKUmaCUfyz7AbvR0p4k4kpLGl2xqhpOFp0aPHG54xwXpZJluHXyi8IQ0F4BTxLTtAF%2BA5R1WyDU5wV4CQQhF4aUvGLINmiO17PrBLe4qqtmNuHKfdeWadfA9Iy20ExB2DTdrYHSnd2jBu%2BGGudQ8wZk17qxsYTXXAea2QxaNngSIItIUjnGZCWs5XOGpxX%2FDGHDmh%2Bqs%2FdV2G%2B2TYvP5SGeAmikKUXDkFLWfrgnTQddPCDWjg6znr1y5dUwhH7b7jpY02I","@xmlns":"http://xml.netbeans.org/schema/entryAppD00RegistrolSchema"}}';
          //CALLBACK ERROR - servicio de registro
          var failFunction = function (msg) {
            $('#modalLoading').modal("hide");
            $scope.endProcessingLogin();
            $scope.serviceTokenProccess = false;
            if ($rootScope.isRegistro) {
              $("#reintentoPrimerLogin").modal({ backdrop: 'static', keyboard: false, closeOnEscape: false });
              $('#modalLoading').modal("hide");
            }
            if (msg)
              $scope.errorLogin(msg);
          };
          servicioPOST("registro", "request=" + JSON.stringify(objectUser), successService, failFunction);

        }; // if function Succes encripted
        //CALLBACK ERROR - al encriptar informacion
        var failFunctionD = function () {
          $scope.errorLogin('<strong>¡Error!</strong> No se logro procesar los datos.');
        };

        encriptarThread(JSON.stringify(objectPapams), fSuccess, failFunctionD, infoObject);
      }; //Fin function continueLogin

      if (infoService.macAddress) {
        continueLogin(idTienda, usuario, pass, infoService.macAddress);
      } else {
        var successGetMacAddress = function () {
          continueLogin(idTienda, usuario, pass, infoService.macAddress);
        }
        $rootScope.getMacAddress(true, successGetMacAddress);

      }
    } else {
      $scope.errorLogin('<strong>¡Error!</strong> No se obtuvo el Token para poder brindar notificaciones, verifique su internet, cierre la aplicación e intente nuevamente.');
      $scope.endProcessingLogin();
    }
  }

  /*
  * Función para reenviar login con Token
  * By Alex
  */
  $scope.serviceToken = {};
  $scope.serviceTokenProccess = false;
  $scope.sendLoginWithToken = function (retry = false) {
    document.activeElement.blur();
    if (retry) {
      if (!$scope.reenvioTokenBan) {
        $scope.messageShow("Ya se ha solicitado un código de activacion, por favor espera un momento, vuelve a intentar en " + $scope.timeReenvioToken + " segundos.");
        return;
      }
      $scope.initCountRetryCode();
      $scope.getServiceLoginInfo($scope.serviceToken.idTienda, $scope.serviceToken.usuario, $scope.serviceToken.pass, undefined, true);
    } else {
      if (!$("#serviceToken_codigo").val() || $("#serviceToken_codigo").val() == "") {
        return $scope.messageShow("<strong>¡Ups! </strong> Ingresa un código.");
      }
      if ($("#serviceToken_codigo").val().length != 6 || isNaN($("#serviceToken_codigo").val())) {
        return $scope.messageShow("<strong>¡Ups! </strong> Código invalido.");
      }
      $scope.serviceTokenProccess = true;
      $scope.getServiceLoginInfo($scope.serviceToken.idTienda, $scope.serviceToken.usuario, $scope.serviceToken.pass, $("#serviceToken_codigo").val());
    }
  }

  $scope.initCountRetryCode = function () {
    $scope.reenvioTokenBan = false;
    $scope.timeReenvioToken = 60;
    $scope.contadorTimeReenvioToken();
  }

  /*
  * Processing
  */
  $scope.processingLogin = function () {
    $(".download_text").html("Procesando información.");
    $('#modalLoading').modal('show');
    $("#btnLoginIngresar").addClass("hide");
    $("#loadingLogin").removeClass("hide");
    $("#nTienda").attr("readonly", "readonly");
    $("#nUsuario").attr("readonly", "readonly");
    $("#nPin").attr("readonly", "readonly");
  }
  /*
  * End Processing
  */
  $scope.endProcessingLogin = function () {
    $('#modalLoading').modal('hide');
    $("#btnLoginIngresar").removeClass("hide");
    $("#loadingLogin").addClass("hide");
    $("#nTienda").removeAttr("readonly");
    $("#nUsuario").removeAttr("readonly");
    $("#nPin").removeAttr("readonly");
  }

  /**
   *	Forma para registrar
   **/
  $scope.startRegister = function () {
    $location.path("/registro_nuevo");
  };

  /**
   *	Sección del registro ************************************
   **/

  $scope.llaveToken = "";

  $scope.validateInfoRegister = function () {
    var validateReg = true;
    messageErrorValidate = "";

    if (!$scope.registro.usuario || $scope.registro.usuario == "") {
      validateReg = false;
      messageErrorValidate += "<br>El usuario es obligatorio.";
    }

    if (!$scope.registro.email || $scope.registro.email == "" || !$scope.validaCorreo($scope.registro.email)) {
      validateReg = false;
      messageErrorValidate += "<br>Ingresa un correo electrónico valido.";
    }

    if (!$scope.registro.pass || $scope.registro.pass == "") {
      validateReg = false;
      messageErrorValidate += "<br>El password es obligatorio.";
    }
    else if ($scope.registro.pass.length < 6) {
      validateReg = false;
      messageErrorValidate += "<br>El password debe tener minimo 6 caracteres.";
    }

    if (!$scope.registro.terminos) {
      validateReg = false;
      messageErrorValidate += "<br>Aun no aceptas los terminos y condiciones de VM.";
    }

    if (!validateReg) {
      $scope.messageShow("<strong>¡Ups! </strong>" + messageErrorValidate);
      $('#modalLoading').modal("hide");
      $("#btnLoginIngresar").removeAttr("disabled");
      $("#inactivar_modalTA").addClass("hide");
    }
   
    return validateReg;
  }

  $scope.validaCorreo = function (email) {
    let re = /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    return re.test(email);
  };

  $scope.scrollTopRegistro = function (idObj) {
    $('.registro_margen').animate({ scrollTop: $('#' + idObj).position().top }, 'slow');
  }

  $scope.validaSMS = function () {
    var dataModal = {
      buttonCloseModal: true,
      blockModal: false,
      image: "img/registro/incon_verificacion_sms.svg",
      idContent: "codigoVerificacionCrearCuenta",
      activeButtonAcept: true,
      functionAcept: $scope.sendServiceRegister,
      textButtonAcept: "CONFIRMAR",
      paramAcept: [2, false],
    }
    $modalVM.html(dataModal);
  }

  $scope.contadorTimeReenvioToken = function () {
    if ($scope.timeReenvioToken == 0) {
      $scope.reenvioTokenBan = true;
    }
    else {
      $scope.timeReenvioToken = $scope.timeReenvioToken - 1;
      $timeout(function () {
        $scope.contadorTimeReenvioToken();
      }, 1000);
    }
  }

  /**
   * Función para validar input de celular
   */
  $scope.validateInfoPhone = function () {
    var validateReg = true;
    messageErrorValidate = "";

    if (!$scope.registro.celular || $scope.registro.celular == "") {
      validateReg = false;
      messageErrorValidate += "<br>Es obligatorio agregar un numero celular.";
    }
    else if ($rootScope.numberValidate($scope.registro.celular, true, true) || String($scope.registro.celular).length != 10) {
      validateReg = false;
      messageErrorValidate += "<br>Ingresa un número de celular valido.";
    }

    if (!validateReg) {
      $scope.messageShow("<strong>¡Ups! </strong>" + messageErrorValidate);
      $('#modalLoading').modal("hide");
      $("#btnLoginIngresar").removeAttr("disabled");
      $("#inactivar_modalTA").addClass("hide");
    }

    return validateReg;
  }

  /**
   * Validar telefono invitado
   * Si no es invitado, pedirá un codigo de invitación
   */
  $scope.validateInvitation = function () {
    $(".download_text").html("Procesando información.");
    $('#modalLoading').modal('show');
    document.activeElement.blur();
    if (!$rootScope.networkStatusConnection) {
      $('#modalLoading').modal('hide');
      $scope.messageShow("No fué posible hacer su registro, verifique su conexión a internet.");
      return;
    }

    if ($scope.validateInfoPhone()) {
      var failFunction = function (msg) {
        if (msg)
          $scope.messageShow("Error en validación de invitación: " + msg);
        $scope.validatePhone = false;
        $("#btnLoginIngresar").removeAttr("disabled");
        $("#inactivar_modalTA").addClass("hide");
        $('#modalLoading').modal('hide');
      }
      $scope.getIP().then(function (response) {

        if (response) {
          switch (response.tipo) {
            case 1:
              $scope.showinputInvitacion = false;
              break;
            case 2:
              $scope.showinputInvitacion = false;
              $scope.registro.invitacion = response.codigo;
              break;
            default:
              break;
          }
        }
        $scope.validatePhone = false;
        if (!$scope.$$phase) $scope.$apply();
        $('#modalLoading').modal('hide');

      }).catch(function (err) {
        $scope.messageShow("Error validación de celular: " + err);
      });

    } else {
      $('#modalLoading').modal('hide');
    }

  }

  /**
   * Codigo por IP
   */
  $scope.getCode = function (ipLocal, celular) {
    var deferred = $q.defer();
    var failFunction = function (msg) {
      deferred.reject("No fue posible obtener respuesta de la validación." + (msg) ? msg : '');
    };
    getShareCode(ipLocal, celular, deferred.resolve, failFunction);
    return deferred.promise;
  };

  $scope.getIP = function () {
    var deferred = $q.defer();
    var $mytimeout;
    if (window.RTCPeerConnection || window.mozRTCPeerConnection || window.webkitRTCPeerConnection) {
      $mytimeout = setTimeout(function () {
        document.getElementById("lanip").value = "ND";
      }, 3000);
      window.RTCPeerConnection = window.RTCPeerConnection || window.mozRTCPeerConnection || window.webkitRTCPeerConnection;
      var $pc = new RTCPeerConnection({ iceServers: [] }), $noop = function () { };
      $pc.createDataChannel("");
      $pc.createOffer($pc.setLocalDescription.bind($pc), $noop);
      $pc.onicecandidate = function ($ice) {
        clearTimeout($mytimeout);
        if (!$ice || !$ice.candidate || !$ice.candidate.candidate)
          return;
        $ip = /([0-9]{1,3}(\.[0-9]{1,3}){3}|[a-f0-9]{1,4}(:[a-f0-9]{1,4}){7})/.exec($ice.candidate.candidate)[1];
        $pc.onicecandidate = $noop;
        //document.getElementById("lanip").value =$ip;
        console.log("$scope.getIP " + $ip);
        $scope.ipLocal = $ip;
        $scope.getCode($ip, $scope.registro.celular).then(deferred.resolve).catch(deferred.reject);
      };
    } else {
      $scope.getCode("0", $scope.registro.celular).then(deferred.resolve).catch(deferred.reject);
    }
    return deferred.promise;
  };

  $scope.reenvioTokenBan = true;
  $scope.registro.token = 0;
  $scope.getTokenRegister = function (reenvio = false) {
    $(".download_text").html("Procesando información.");
    $('#modalLoading').modal('show');
    if (!$rootScope.networkStatusConnection) {
      $('#modalLoading').modal('hide');
      $scope.messageShow("No fué posible hacer su registro, verifique su conexión a internet.");
      return;
    }

    if (!$scope.reenvioTokenBan) {
      $('#modalLoading').modal('hide');
      $scope.messageShow("Ya se ha solicitado un código de activacion, por favor espera un momento, vuelve a intentar en " + $scope.timeReenvioToken + " segundos.");
      return;
    }

    $scope.registro.activacion = "";
    if ($scope.validateInfoRegister()) {
      var continueRegister = function (macAddress) {
        $scope.registro.macAddress = macAddress;
        var objectParam = {
          "IdDisp": macAddress,
          "idApp": idAppMovil,
          "IdOperacion": "8",
          "Cifrado": true
        };

        var objectContToken = {
          "celular": $scope.registro.celular,
          "usuario": $scope.registro.usuario,
          "token": $scope.registro.token,
          "correo": ($scope.registro.email) ? $scope.registro.email : $scope.registro.celular + "@mail.com"
        };
        var fSuccessToken = function (dataEncripted) {
          var objectRequestToken = {
            "request": {
              "param": dataEncripted[0],
              "cont": dataEncripted[1],
              "@xmlns": "http://xml.netbeans.org/schema/entryTokenProvider"
            }
          };

          var successServiceToken = function (objService) {
            if (reenvio) {
              $('#modalLoading').modal('hide');
              $scope.messageShow("En unos momentos reenviaremos tu código de activación.");
            } else {
              $('#modalLoading').modal('hide');
            }

            if (objService.response.error && objService.response.error != "false") {
              $scope.mensajeError = objService.response.descripcionError;
              if (!$scope.$$phase) $scope.$apply();
              $('#modal-errorRegistro').modal('show');
              $("#btnLoginIngresar").removeAttr("disabled");
              $("#inactivar_modalTA").addClass("hide");
              $('#modalLoading').modal('hide');
            } else {
              $scope.validaSMS();
              $timeout(function () {
                $scope.reenvioTokenBan = true;
                console.log("cambio bandera true");
              }, 60000);
              $scope.reenvioTokenBan = false;
              $scope.timeReenvioToken = 60;
              $scope.contadorTimeReenvioToken();
              $("#btnLoginIngresar").attr("disabled", "disabled");
              $("#inactivar_modalTA").removeClass("hide");
              var successGetToken = function (tokenService) {
                //Pre Registro, Landing page web.
                $rootScope.userCellPhone = $scope.registro.celular;
                if (!$rootScope.$$phase) $rootScope.$apply();

                $scope.registro.token = tokenService;
                $('#modalLoading').modal('hide');
              }

              var failGetToken = function (error) {
                $scope.registro.token = 0;
                $('#modalLoading').modal('hide');
              }

              desencriptarThread(objService.response.token, successGetToken, failGetToken, "Desencriptar token");
            }
          }

          var failFunctionServerT = function (msg) {
            if (msg)
              $scope.messageShow(msg);
            $("#btnLoginIngresar").removeAttr("disabled");
            $("#inactivar_modalTA").addClass("hide");
            $('#modalLoading').modal('hide');
          }

          servicioPOSTTokenRegistro(JSON.stringify(objectRequestToken), successServiceToken, failFunctionServerT, "Generar Token para registro");

        }

        var failFunctionToken = function () {
          $('#modalLoading').modal('hide');
          $scope.messageShow("No fue posible preparar la información, contacte a VirtualMarket.");
        }
        encriptarThread([JSON.stringify(objectParam), JSON.stringify(objectContToken)], fSuccessToken, failFunctionToken);

      }
      if (infoService.macAddress) {
        continueRegister(infoService.macAddress);
      } else {
        var successGetMacAddress = function () {
          continueRegister(infoService.macAddress);
        }
        $rootScope.getMacAddress(true, successGetMacAddress);
      }

    } else {
      $('#modalLoading').modal('hide');
    }
  }

  $scope.proccessInfo = false;
  $scope.sendServiceRegister = function () {
    // $rootScope.modalHTML.disabledAcept = true;
    //Función del proceso de registro
    if (!$scope.proccessInfo) { //Validar solo un click
      $scope.proccessInfo = true;
      $(".download_text").html("Validando información...");
      $('#modalLoading').modal({ backdrop: 'static', keyboard: false, closeOnEscape: false }).on('hidden.bs.modal', function () {
        $scope.proccessInfo = false;
      });
      var fRegistro = function (latitud, longitud, tipo) {
        var objectPapams = {
          "IdDisp": $scope.registro.macAddress,
          "idApp": idAppMovil,
          "IdOperacion": "8",
          "Cifrado": true,
          "AppVersion": versionApp
        };
        var stringDateObject = new Date();
        var objectCont = {
          "email": ($scope.registro.email) ? $scope.registro.email : $scope.registro.celular + "@mail.com",
          "celular": $scope.registro.celular,
          "user": $scope.registro.usuario,
          "pass": $scope.registro.pass,
          "token": $scope.registro.token,
          "activacion": String($scope.registro.codigo),
          "latitud": latitud,
          "longitud": longitud,
          "tipoUbicacion": tipo,
          "invitacion": ($scope.registro.invitacion) ? $scope.registro.invitacion : ''
        };

        var fSuccess = function (dataEncripted) {
          var objectRequestRegister = {
            "request": {
              "param": dataEncripted[0],
              "cont": dataEncripted[1]
            }
          };
          var successServiceRegister = function (objService) {
            //Verificar error en el servicio
            if (objService.response.error && objService.response.error != "false") {
              // $rootScope.modalHTML.disabledAcept = "false";
              $scope.messageShow('<strong>¡Error ' + objService.response.idError + '!</strong> ' + objService.response.descripcionError);
              $("#btnLoginIngresar").removeAttr("disabled");
              $("#inactivar_modalTA").addClass("hide");
              $('#modalLoading').modal('hide');
            } else {
              var successGetIdTienda = function (respDesencript) {
                var infoRed = respDesencript[1];
                //Pre Registro, Landing page web.
                $rootScope.isRegistro = true;
                $rootScope.userCellPhone = $scope.registro.celular;
                if (!$rootScope.$$phase) $rootScope.$apply();

                $scope.registroIdTienda = respDesencript[0];
                $(".download_text").html("Guardando información...");

                $scope.processInfoRed(infoRed).then($scope.datosGenerales).catch(function (error) {
                  $scope.messageShow("No fué posible cargar información de red.");
                  $scope.datosGenerales();
                });
                if ($scope.registro.invitacion != null && $scope.registro.invitacion !== '') {
                  // let dataShare = {
                  //   abonar:true,
                  //   codigo: $scope.registro.invitacion
                  // };

                  // firebase.database().ref("Tiendas/" + $scope.registroIdTienda + "/configuraciones/recompensaInvitacion").update(dataShare);
                  console.log("invitedRegistered service" + $scope.ipLocal + "," + $scope.registroIdTienda);
                  invitedRegistered($scope.ipLocal, $scope.registroIdTienda);
                }
              }

              var failGetIdTienda = function (error) {
                $('#modalLoading').modal('hide');
                $scope.messageShow('<strong>¡Error!</strong> ' + error);
                console.log("No se pudo desencriptar el idTienda registro:", error);
              }

              desencriptarThread([objService.response.id, objService.response.netInfo], successGetIdTienda, failGetIdTienda, "Desencriptar idTienda");
            } //Fin ELSE objService.response.error
          }; //Fin Function successService

          var failFunctionServerR = function (msg) {
            if (msg)
              $scope.messageShow(msg);
            $("#btnLoginIngresar").removeAttr("disabled");
            $("#inactivar_modalTA").addClass("hide");
            $('#modalLoading').modal('hide');
          };
          servicioPOSTRegistro(JSON.stringify(objectRequestRegister), successServiceRegister, failFunctionServerR, "Registro de nueva tienda");
        };

        var failFunction = function () {
          // $rootScope.modalHTML.disabledAcept = "false";
          $scope.messageShow('<strong>¡Error!</strong> No se logro procesar los datos.');
          $("#btnLoginIngresar").removeAttr("disabled");
          $("#inactivar_modalTA").addClass("hide");
          $('#modalLoading').modal('hide');
        };

        encriptarThread([JSON.stringify(objectPapams), JSON.stringify(objectCont)], fSuccess, failFunction);
      };

      //Se agrega solicitud de Geoposición
      $rootScope.permisosLocation(function () {
        $geolocation.getCurrentPosition({ maximumAge: 20000, timeout: 20000, enableHighAccuracy: true }).then(function (location) {
          fRegistro(String($geolocation.position.coords.latitude), String($geolocation.position.coords.longitude), $geolocation.position.tipo);
        },
          function (error) {
            fRegistro("0", "0", 0);
          });
      });
    }//Fin if proccessInfo
  };

  $scope.sinVerificacion = function () {
    var obj = {
      'fechaRegistro': $recursosVM.formatDatetoString(new Date(), "yyyy-mm-dd"),
      'verificado': false
    };


    firebase.database().ref("Tiendas/" + $scope.registroIdTienda + "/configuraciones/verificacionCuenta").set(obj);
    $scope.loginRegistro();
  }

  $scope.loginRegistro = function () {
    $scope.lTienda = $scope.registroIdTienda;
    $scope.lUsr = $scope.registro.usuario;
    $scope.lPin = $scope.registro.pass;
    var objectToSend = {};
    objectToSend.tipoRegistro = "organico";
    objectToSend.idTienda = $scope.registroIdTienda;

    if (!$scope.$$phase) $scope.$apply();
    $rootScope.isRegistro = true;
    $scope.startLogin();
  }


  $scope.Modal_callM = function () {
    $("#modal_Callme").modal('show');
  };

  $scope.Modal_callMeClose = function () {
    $("#modal_Callme").modal('hide');
  };

  $scope.datosGenerales = function () {
    var functionError = function () {
      if ($('#modalLoading').hasClass("in")) {
        $('#modalLoading').modal('hide');
        if (!$scope.$$phase) $scope.$apply();
      }
    }
    $rootScope.permisosLocation(function () {
      if ($rootScope.isRegistro) {
        var obj = {
          'usuario': $scope.registro.usuario,
          'celular': ($scope.registro.celular) ? $scope.registro.celular : "",
          'correo': ($scope.registro.email) ? $scope.registro.email : "",
          'bonificacion': true
        };
        cordova.plugins.diagnostic.isLocationAvailable(function (available) {
          if (available) {
            $geolocation.getCurrentPosition({ maximumAge: 20000, timeout: 20000, enableHighAccuracy: true }).then(function (location) {
              obj.latitud_registro = String($geolocation.position.coords.latitude);
              obj.longitud_registro = String($geolocation.position.coords.longitude);
              $scope.addDataPerfil(obj);
            },
              function (error) {
                obj.latitud_registro = "0";
                obj.longitud_registro = "0";
                $scope.addDataPerfil(obj);
              });
          }
          else {
            obj.latitud_registro = "0";
            obj.longitud_registro = "0";
            $scope.addDataPerfil(obj);
          }
        }, function (error) {
          $geolocation.getCurrentPosition({ maximumAge: 20000, timeout: 20000, enableHighAccuracy: true }).then(function (location) {
            obj.latitud_registro = String($geolocation.position.coords.latitude);
            obj.longitud_registro = String($geolocation.position.coords.longitude);
            $scope.addDataPerfil(obj);
          },
            function (error) {
              obj.latitud_registro = "0";
              obj.longitud_registro = "0";
              $scope.addDataPerfil(obj);
            });
        });
      } else if ($('#modalLoading').hasClass("in")) {
        functionError();
      }
    }, functionError);
  }

  $scope.addDataPerfil = function (obj) {
    $(".download_text").html("Guardando información perfiles...");
    firebase.database().ref("perfiles/" + $scope.registroIdTienda + "/general").set(obj);

    var obj2 = {
      nombreTienda: "Tienda de " + $scope.registro.usuario
    }
    firebase.database().ref("perfiles/" + $scope.registroIdTienda + "/bienvenidoPerfil").set(obj2);

    var refBonificacion = firebase.database().ref("configuraciones/EyPagoPos/bonificacion/validaNegocio/");
    refBonificacion.once("value", function (snapshot) {
      if (snapshot.exists()) {
        let bndBono = snapshot.val();
        if (bndBono) {
          firebase.database().ref("perfiles/" + $scope.registroIdTienda + "/status").set(2);
        }
        else {
          firebase.database().ref("perfiles/" + $scope.registroIdTienda + "/status").set(1);
        }
      }
      else {
        firebase.database().ref("perfiles/" + $scope.registroIdTienda + "/status").set(2);
      }
    });
    $scope.loginRegistro();
  }

  // login callback
  $scope.verificacionSuccess = function (response) {
    $scope.viewRegistro = true;
    $scope.viewValidacion = false;
    AccountKitPlugin.getAccount($scope.obtenerDataAccountKit, $scope.errorDataAccountKit);
    if (!$scope.$$phase) $scope.$apply();
  }

  // login callback
  $scope.verificacionError = function (response) {
    console.log("Fallo verificacion AccountKit", response);
  }

  $scope.errorDataAccountKit = function (response) {
    console.log("Error al traer data de AccountKit");
    var dataModal = {
      buttonCloseModal: true,
      blockModal: false,
      title: "Error al recuperar datos de verificación",
      functionAcept: $scope.desvincularAccountKit
    }
    $modalVM.notification(dataModal);
  }

  $scope.modalTerminosCondiciones = function () {
    var dataModal = {
      buttonCloseModal: true,
      blockModal: false,
      idContent: "terminos-condiciones",
      activeButtonAcept: false,
      activeButtonCancel: false
    }

    $modalVM.html(dataModal);
  }

  $scope.verPasswordRegistro = function (viewPass) {
    // var passView = $(".passView").val();
    $scope.registro.viewPass = viewPass;
    if (!$scope.$$phase) $scope.$apply();
  }

  $scope.obtenerDataAccountKit = function (info) {
    $scope.registro.idAccountKit = info.accountId;
    if (info.phoneNumber) {
      $scope.registro.celular = info.phoneNumber;
    }
    if (info.email)
      $scope.registro.email = info.email;
  }

  $scope.desvincularAccountKit = function (info) {
    $modalVM.close(1);
    AccountKitPlugin.logout();
    $scope.viewRegistro = false;
    $scope.viewValidacion = true;
    if (!$scope.$$phase) $scope.$apply();
  }

  $scope.verificacionEmail = function () {
    var options = {
      useAccessToken: true,
      defaultCountryCode: "MX",
      facebookNotificationsEnabled: true
    }
    AccountKitPlugin.loginWithEmail(options, $scope.verificacionSuccess, $scope.verificacionError);
  }

  $scope.verificacionSMS = function () {
    var options = {
      useAccessToken: true,
      defaultCountryCode: "MX",
      facebookNotificationsEnabled: true
    }
    AccountKitPlugin.loginWithPhoneNumber(options, $scope.verificacionSuccess, $scope.verificacionError);
  }

  $scope.cancelServiceRegister = function () {
    $location.path("/registro");
    if (!$scope.$$phase) $scope.$apply();
  };

  $scope.generaRegistroTienda = function () {
    $(".download_text").html("Creando Cuenta");
    $('#modalLoading').modal("show");
    if (!$rootScope.networkStatusConnection) {
      $('#modalLoading').modal("hide");
      $scope.messageShow("No fué posible hacer su registro, verifique su conexión a internet.");
      return;
    }
    if ($scope.validateInfoRegister()) {
      var continueRegister = function (macAddress) {
        $scope.registro.macAddress = macAddress;
        var objectParam = {
          "IdDisp": macAddress,
          "idApp": idAppMovil,
          "IdOperacion": "8",
          "Cifrado": true,
          "AppVersion": versionApp
        };

        if ($scope.registro.celular)
          $scope.registro.celular = $scope.registro.celular.replace('+52', '')
        var objectContToken = {
          "user": $scope.registro.usuario,
          "pass": $scope.registro.pass,
          "email": ($scope.registro.email) ? $scope.registro.email : "",
          "celular": ($scope.registro.celular) ? $scope.registro.celular : "",
          "key": $scope.registro.idAccountKit,
          "loginId": "1",
        };

        var fSuccessToken = function (dataEncripted) {
          var objectRequestToken = {
            "request": {
              "param": dataEncripted[0],
              "cont": dataEncripted[1]
            }
          };

          var successServiceToken = function (objService) {
            if (objService.response.error && objService.response.error != "false") {
              $scope.mensajeError = objService.response.descripcionError;
              if (!$scope.$$phase) $scope.$apply();
              var dataModal = {
                buttonCloseModal: true,
                blockModal: false,
                title: $scope.mensajeError,
                functionAcept: $scope.desvincularAccountKit
              }
              $modalVM.notification(dataModal);
              $("#modalLoading").modal('hide');
              $("#btnLoginIngresar").removeAttr("disabled");
              $("#inactivar_modalTA").addClass("hide");
            } else {
              var successGetIdTienda = function (respDesencript) {
                var infoRed = respDesencript[1];
                //Pre Registro, Landing page web.
                $rootScope.isRegistro = true;
                $rootScope.userCellPhone = $scope.registro.celular;
                if (!$rootScope.$$phase) $rootScope.$apply();

                $scope.registroIdTienda = respDesencript[0];

                $scope.processInfoRed(infoRed).then($scope.datosGenerales).catch(function (error) {
                  $scope.messageShow("No fué posible cargar información de red.");
                  $scope.datosGenerales();
                });
              }

              var failGetIdTienda = function (error) {
                console.log("No se pudo desencriptar el idTienda registro:", error);
              }

              desencriptarThread([objService.response.id, objService.response.netInfo], successGetIdTienda, failGetIdTienda, "Desencriptar idTienda");
            }
          }

          var failFunctionServerT = function (msg) {
            if (msg)
              $scope.messageShow(msg);
            $('#modalLoading').modal("hide");
            $("#btnLoginIngresar").removeAttr("disabled");
            $("#inactivar_modalTA").addClass("hide");
          }

          servicioPOSTRegistro(JSON.stringify(objectRequestToken), successServiceToken, failFunctionServerT, "Generar Token para registro");
        }
        var failFunctionToken = function () {
          console.log("No se pudo realizar encriptacion en registro.");
          $('#modalLoading').modal("hide");
        }
        encriptarThread([JSON.stringify(objectParam), JSON.stringify(objectContToken)], fSuccessToken, failFunctionToken);
      }
      if (infoService.macAddress) {
        continueRegister(infoService.macAddress);
      } else {
        var successGetMacAddress = function () {
          continueRegister(infoService.macAddress);
        }
        $rootScope.getMacAddress(true, successGetMacAddress);
      }
    }
  }

  $scope.processInfoRed = function (obj) {
    var deferred = $q.defer();

    if (obj && obj != "") {
      localStorage.setItem('infoRed', obj);
    }
    deferred.resolve($scope.pathFileDatabases);
    return deferred.promise;
  }

  /*
  * Funcion para abrir la modal de recuperar tienda, se regreso a HTML por que no funcionaba adecuadamente, se agrega correoUsuario
  * By Alex
  * 04-04-18
  */
  $scope.recuperaTienda = {};
  $scope.showModalRecuperarTienda = function () {
    $scope.recuperaTienda.telefonoUsuario = "";
    $scope.recuperaTienda.correoUsuario = "";
    $scope.recuperaTienda.codigoRT = "";
    $scope.recuperaTienda.idUsuarioRT = "";
    $scope.recuperaTienda.idTiendaRT = "";
    $scope.recuperaTienda.passwordRT = "";
    $scope.recuperaTienda.passwordRT2 = "";
    $scope.recuperaTienda.validPhone = true;
    $scope.recuperaTienda.validCode = true;
    $scope.recuperaTienda.validPassword = true;
    $scope.bndEnvioCorreoRecuperar = false;

    $("#recuperaTienda").modal("show");
  }

  $scope.showModalCodigoValidacion = function () {
    $("#recuperaTienda").modal("hide");
    var dataModal = {
      buttonCloseModal: true,
      blockModal: false,
      image: "img/registro/incon_verificacion_sms.svg",
      idContent: "codigoVerificacionRecTienda",
      activeButtonAcept: true,
      functionAcept: $scope.recuperarTienda,
      textButtonAcept: "ACEPTAR",
      paramAcept: [2, false],
    }

    $modalVM.html(dataModal);
  }

  $scope.showModalRecuperarTienda2 = function () {
    var dataModal = {
      buttonCloseModal: true,
      blockModal: false,
      title: "RECUPERAR ID TIENDA, USUARIO O CONTRASEÑA",
      image: "img/registro/icono_recuperar_tienda.svg",
      idContent: "datosRecuperarTienda",
      activeButtonAcept: true,
      functionAcept: $scope.recuperarTienda,
      textButtonAcept: "ACEPTAR",
      paramAcept: [3, false],
      disabledAcept: "recuperaTienda.validPassword"
    }

    $modalVM.html(dataModal);
  }

  /*
  * Funcion para validar que se ingresara un numero de celular o un correo antes de consumir el servicio
  * By Alex
  * 04-04-18
  */
  $scope.validateInfoRecoverStore = function (operacion, reenvioRT) {
    if (($scope.recuperaTienda.correoUsuario != "" && $scope.bndEnvioCorreoRecuperar) || ($scope.recuperaTienda.telefonoUsuario != "" && !$scope.bndEnvioCorreoRecuperar)) {
      if ($scope.bndEnvioCorreoRecuperar)
        $scope.recuperaTienda.telefonoUsuario = "";
      else
        $scope.recuperaTienda.correoUsuario = "";

      $scope.recuperarTienda(operacion, reenvioRT);
    } else {
      if ($scope.bndEnvioCorreoRecuperar)
        $scope.errorLogin('<strong>¡Ups!</strong> Ingrese un correo electrónico');
      else
        $scope.errorLogin('<strong>¡Ups!</strong> Ingrese un número de teléfono');

    }
  }

  $scope.recuperarTienda = function (operacion, reenvioRT) {
    if (reenvioRT) {
      $scope.messageShow("En unos momentos reenviaremos tu código de activación");
    }

    var failFunction = function (msg) {
      if (msg)
        $('#modalLoading').modal('hide');
      $scope.messageShow(msg);
    };

    var continueF = function (macAddress) {
      var param = {
        "IdDisp": macAddress,
        "idApp": idAppMovil,
        "IdOperacion": "8",
        "Cifrado": true
      };

      var cont = {
        "idUsuario": $scope.recuperaTienda.idUsuarioRT,
        "idTienda": $scope.recuperaTienda.idTiendaRT,
        "pwd": String($scope.recuperaTienda.passwordRT),
        "celular": String($scope.recuperaTienda.telefonoUsuario),
        "email": String($scope.recuperaTienda.correoUsuario),
        "codigo": String($scope.recuperaTienda.codigoRT),
        "operacion": operacion
      };

      var successService = function (objService) {
        if (objService.response.error && objService.response.error != "false") {
          failFunction("¡Error " + objService.response.idError + "! " + objService.response.descripcionError);
        } else {
          $('#modalLoading').modal('hide');
          if (operacion == 1) {
            $scope.showModalCodigoValidacion();
          } else if (operacion == 2) {
            var fSuccessRT = function (decResponse) {
              obj = JSON.parse(decResponse);
              $scope.recuperaTienda.idTiendaRT = obj.idTienda;
              $scope.recuperaTienda.idUsuarioRT = obj.idUsuario;
              $scope.$apply();
              $scope.showModalRecuperarTienda2();
            };
            desencriptarThread(objService.response.mensaje, fSuccessRT, failFunction);
          } else if (operacion == 3) {
            $modalVM.close(3);
            $scope.messageShow("¡Contraseña cambiada exitosamente!", 6000);
          }
        }
      }

      var fSuccess = function (dataEncripted) {
        var objectRequestRegister = {
          "request": {
            "param": dataEncripted[0],
            "cont": dataEncripted[1],
            "@xmlns": "http://xml.netbeans.org/schema/recuperacionTienda"
          }
        };
        servicioGeneralEntryPoint(urlRecuperaTienda, JSON.stringify(objectRequestRegister), successService, failFunction);
      }

      $('#modalLoading').modal('show');
      encriptarThread([JSON.stringify(param), JSON.stringify(cont)], fSuccess, failFunction);
    }
    if (infoService.macAddress) {
      continueF(infoService.macAddress);
    } else {
      var successGetMacAddress = function () {
        continueF(infoService.macAddress);
      }
      $rootScope.getMacAddress(true, successGetMacAddress);
    }
  }

  $scope.validarTelefonoRT = function () {
    if (String($scope.recuperaTienda.telefonoUsuario).length == 10) {
      $scope.recuperaTienda.validPhone = false;
    } else if (!$scope.recuperaTienda.validPhone) {
      $scope.recuperaTienda.validPhone = true;
    }
  }

  $scope.validarCodigoRT = function () {
    if (String($scope.recuperaTienda.codigoRT).length == 4 && $scope.recuperaTienda.codigoRT > 0) {
      $scope.recuperaTienda.validCode = false;
    } else if (!$scope.recuperaTienda.validCode) {
      $scope.recuperaTienda.validCode = true;
    }
  }

  $scope.validarPasswordRT = function () {
    if (String($scope.recuperaTienda.passwordRT).length > 5 && String($scope.recuperaTienda.passwordRT).length <= 10 && $scope.recuperaTienda.passwordRT == $scope.recuperaTienda.passwordRT2) {
      $scope.recuperaTienda.validPassword = false;
    } else if (!$scope.recuperaTienda.validPassword) {
      $scope.recuperaTienda.validPassword = true;
    }
  }

});

//Carga de algunos elementos
app.controller('loadAppController', function ($scope, $location, $rootScope, $q, factoryDownload) {
  var startChangeEncript = false;
  var startFunctionLoadApp = false;
  var startDescargaDB = false;

  window.shouldRotateToOrientation = function (degrees) {
    return true;
  }

  $rootScope.direccion = $location.path();
  $rootScope.device = null;

  angular.element(document).ready(function () {

    //Evento para iniciar la carga de la app
    document.addEventListener("deviceready", iniciaCarga, false);

    $scope.initPrecarga = function () {
      $rootScope.porcentaje = "Descargando precarga...";
      if (!$rootScope.$$phase) $rootScope.$apply();
      if (!startDescargaDB) {
        startDescargaDB = true;

        //Inicia conexión a BDs para generar ruta del archivo
        let isAndroid = (device.platform == "Android" || device.platform == "android");
        dbSqlTerminalTemp = new DBSQLite("TestDB", isAndroid);

        //if(false){
        $("#modalPrecarga").modal('hide');
        $("#modalLoading").modal('show');

        setTimeout(function () {
          //Estaba estatico pero se puso cordova.file.dataDirectory y es necesario esperar 2 segundos
          var storeDB = cordova.file.dataDirectory; //cordova.file.applicationStorageDirectory;
          var pathFileDB = "../app_webview/Default/databases/file__0/";

          if (device.platform != "Android" && device.platform != "android") {
            pathFileDB = "../WebKit/LocalStorage/file__0/";
          } else {
            //Verifica la ubicación del archivo de configuración: Databases.db
            let pathDatabasesDB = storeDB + "../app_webview/Default/databases/";
            window.resolveLocalFileSystemURL(pathDatabasesDB + "Databases.db",
              function () {
                //Sigue con el proceso de descarga
                delete dbSqlTerminalTemp;
                console.log("Usa ruta primaria.");
                delete dbSqlTerminalTemp;
                localStorage.setItem("pathDatabase", storeDB + pathFileDB);
                $scope.descargaPrecarga(storeDB + pathFileDB);
              },
              function () {
                //Busca en ruta alternativa
                pathDatabasesDB = storeDB + "../app_webview/databases/";
                window.resolveLocalFileSystemURL(pathDatabasesDB + "Databases.db",
                  function () {
                    //Sigue con el proceso de descarga
                    console.log("Usa ruta secundaria.");
                    delete dbSqlTerminalTemp;
                    pathFileDB = "../app_webview/databases/file__0/";
                    localStorage.setItem("pathDatabase", storeDB + pathFileDB);
                    $scope.descargaPrecarga(storeDB + pathFileDB);
                  },
                  function () {
                    //Corre proceso de búsqueda de archivo
                    console.log("No encuentra archivo de configuración.");
                    delete dbSqlTerminalTemp;
                    let myPath = storeDB + "../";
                    $scope.getDirectories(myPath).then(function (pathFileDatabases) {
                      let finalPath = pathFileDatabases.replace('Databases.db', '');
                      finalPath = finalPath + "file__0/";
                      console.log("Se encontró el archivo: " + finalPath);
                      localStorage.setItem("pathDatabase", finalPath);
                      $scope.descargaPrecarga(finalPath);
                    }, function (err) {
                      console.log("No se encontró el archivo en los directorios");
                    });
                  }
                );
              }
            );
          }
        }, 2000);
      } //fin if
    }; // fin initPrecarga

    $scope.descargaPrecarga = function (pathDatabase) {
      //PRECARGA VM MOVIL
      var url = "Precarga/PrecargaEyPagoPos.zip";
      if (ambienteFlag == 1) {
        url = "Precarga/PrecargaEyPagoPos_desa.zip";
      }
      try {
        AWS.config.update({
          accessKeyId: "YOUR_AWS_ACCESS_KEY_ID",
          secretAccessKey: "YOUR_AWS_SECRET_ACCESS_KEY"
        });
        var s3 = new AWS.S3();
        var params = {
          Bucket: precargaS3,
          Key: url
        };
        s3.getObject(params, function (err, data) {
          if (err) {
            // $(".messageDownload").html("<strong>Error! </strong><br/>No se pudo obtener información de los productos en el servidor VM.").show();
            // $(".messageDownload").html("<strong>Paso 1 de 3 </strong><br/>Error en la conexión al servidor").show();
            //$(".div_descarga").show();
            $("#modalLoading").modal('hide');
            $("#modalPrecarga").modal('show');
          } else {
            console.log("Success Array de S3");
            var Uint8ToBase64 = function (u8Arr) {
              var CHUNK_SIZE = 0x8000; //arbitrary number
              var index = 0;
              var length = u8Arr.length;
              var result = '';
              var slice;
              while (index < length) {
                slice = u8Arr.subarray(index, Math.min(index + CHUNK_SIZE, length));
                result += String.fromCharCode.apply(null, slice);
                index += CHUNK_SIZE;
              }
              return btoa(result);
            };
            var fileTransfer = new FileTransfer();
            fileTransfer.download("data:application/zip;base64," + Uint8ToBase64(data.Body), pathDatabase + "dbTerminal.zip",
              function (entry) {
                zip.unzip(pathDatabase + "dbTerminal.zip", pathDatabase, function () {
                  console.log("BD creada");
                  if (device.platform != "Android" && device.platform != "android") {
                    var fErrorDB = function () {
                      $("#modalLoading").modal('hide');
                      $("#modalPrecarga").modal('show');
                      entry.remove();
                    };
                    var fSuccessDB = function (BDs) {
                      var arrayResult = BDs.split(",_,");
                      let isAndroid = (device.platform == "Android" || device.platform == "android");
                      dbSqlTerminalTemp = new DBSQLite("MyDB", isAndroid);
                      var checkNameDBSuccess = function (Dbs2) {
                        var arrayResult2 = Dbs2.split(",_,");
                        var renameDatabase = function (nameOld, nameNew, fSuccessRename) {
                          window.resolveLocalFileSystemURL(storeDB + pathFileDB + nameOld,
                            function (fileEntry) {
                              console.log("fileEntre");
                              window.resolveLocalFileSystemURL(storeDB + pathFileDB,
                                function (dirEntry) {
                                  console.log("dirEntry");
                                  fileEntry.moveTo(dirEntry, nameNew, fSuccessRename, fErrorDB);
                                },
                                fErrorDB);
                            },
                            fErrorDB);
                        };
                        for (i = 0; i < arrayResult2.length; i++) {
                          var bndEncontrado = false;
                          var nameDBEncontrado = "";
                          for (j = 0; j < arrayResult.length; j++) {
                            console.log("Comparando Bases de datos", arrayResult[j] + "==" + arrayResult2[i], arrayResult[j] == arrayResult2[i]);
                            if (arrayResult[j] == arrayResult2[i]) {
                              bndEncontrado = true;
                            } else {
                              nameDBEncontrado = arrayResult2[i];
                            }
                          }
                          console.log("bndEncontrado", bndEncontrado);
                          if (!bndEncontrado) {
                            var sRename1 = function () {
                              console.log("Rename 1");
                              var sRename2 = function () {
                                console.log("Rename 2");
                                var sRename3 = function () {
                                  console.log("Rename 3");
                                  delete dbSqlTerminalTemp;
                                  $(".messageDownload").html("<strong>¡Éxito! </strong><br/>Información descargada correctamente. Base de datos de EyPago actualizada.").show();
                                  entry.remove();
                                  setTimeout(function () {
                                    $("#closeMessageDownload").click();
                                  }, 5500);
                                  guardarVersion();
                                };
                                console.log("llamando 3");
                                renameDatabase("1_", "1", sRename3);
                              };
                              console.log("llamando 2");
                              renameDatabase("1", nameDBEncontrado, sRename2);
                            };
                            console.log("llamando 1");
                            renameDatabase(nameDBEncontrado, "1_", sRename1);
                            break;
                          }
                        }
                      };
                      encriptacionVM.readFilesDbs("/Library/WebKit/LocalStorage/file__0/", checkNameDBSuccess, null);
                    };
                    encriptacionVM.readFilesDbs("/Library/WebKit/LocalStorage/file__0/", fSuccessDB, fErrorDB);
                  } else {
                    $(".messageDownload").html("<strong>¡Éxito! </strong><br/>Información descargada correctamente. Base de datos de EyPago actualizada.").show();
                    entry.remove();
                    setTimeout(function () {
                      $("#closeMessageDownload").click();
                    }, 5500);
                    guardarVersion();
                  }
                });

              },
              function (err) {
                console.log("No se guardo BD ZIP: ", err);
                $("#modalLoading").modal('hide');
                $("#modalPrecarga").modal('show');
              }
            );
          }
        });
      } catch (err) {
        console.log(".:errorrrr: ", err.message);
        $("#modalLoading").modal('hide');
        $("#modalPrecarga").modal('show');
      }
    }

    $scope.fileExists = false;
    $scope.pathFileDatabases = null;
    $scope.getDirectories = function (myPath) {
      var deferred = $q.defer();
      window.resolveLocalFileSystemURL(myPath, function (dirEntry) {
        var directoryReader = dirEntry.createReader();
        directoryReader.readEntries(onSuccessCallback, onFailCallback);
      });

      function onSuccessCallback(entries) {
        console.log("Cantidad de directorios: " + entries.length);

        var storeDB = cordova.file.dataDirectory;
        var promises = [];

        for (let cont = 0; cont < entries.length; cont++) {
          (function (cont) {
            let directory = entries[cont];
            if (directory.isDirectory) {
              let fullPath = directory.fullPath;
              if (fullPath.substring(0, 1) === "/") {
                fullPath = fullPath.substring(1, fullPath.length);
              }
              console.log("PATH: " + storeDB + fullPath);
              let pathFile = storeDB + fullPath + "Databases.db";
              var promiseFindFile = $scope.existFile(pathFile);
              promises.push(promiseFindFile);
              promiseFindFile.then(function (path) {
                if (path) {
                  //Se encuenta el archivo
                  console.log("Se encuentra el archivo en la ruta: " + path);
                  $scope.fileExists = true;
                  $scope.pathFileDatabases = path;
                }
              });
            }
          })(cont);
        }
        console.log("Termina iteracion");
        Promise.all(promises).then(() => {
          console.log("Valida si encontró el archivo");
          if ($scope.fileExists) {
            deferred.resolve($scope.pathFileDatabases);
          } else {
            if (entries.length > 0) {
              console.log("Buscar dentro de los subdirectorios");
              for (let cont = 0; cont < entries.length; cont++) {
                (function (cont) {
                  let directory = entries[cont];
                  if (directory.isDirectory) {
                    let fullPath = directory.fullPath;
                    if (fullPath.substring(0, 1) === "/") {
                      fullPath = fullPath.substring(1, fullPath.length);
                    }
                    console.log("PATH: " + storeDB + fullPath);
                    let pathFile = storeDB + fullPath;
                    $scope.getDirectories(pathFile).then(function (path) {
                      if (path) {
                        //Se encuenta el archivo
                        console.log("Se encuentra el archivo en la ruta: " + path);
                        $scope.fileExists = true;
                        $scope.pathFileDatabases = path;
                        deferred.resolve($scope.pathFileDatabases);
                      }
                    });
                  }
                })(cont);
              }
            }
          }
        });
      }

      function onFailCallback() {
        console.log("Error");
        deferred.reject(null);
      }
      return deferred.promise;
    }

    $scope.existFile = function (pathFile) {
      var deferred = $q.defer();
      window.resolveLocalFileSystemURL(pathFile,
        function () {
          //Se encuentra el archivo
          deferred.resolve(pathFile);
        },
        function () {
          //No se encuentra el archivo en el directorio
          console.log("No encuentra archivo en el directorio.");
          deferred.resolve(null);
        }
      );
      return deferred.promise;
    }

    //Inicia la actualizacion de estructura de BD
    //Antes de iniciar reportar a la encargada de BD de actualizar la tabla de tb_procesos y generar el cambio de estructura que realizaran
    //El proceso debe de realizarse con promesas
    $scope.initEstructuraProcesos = function () {
      console.log("registro_controller", ".:initEstructuraProcesos:.");
      if (dbSql != null) {
        let functionSuccess = function (tx, rs) {
          $scope.procesosRealizados = [];

          //Obteniendo los procesos realizados
          for (var i = 0; i < rs.rows.length; i++) {
            var id = rs.rows.item(i).id;
            $scope.procesosRealizados.push(id);
          }

          $scope.procesosPendientes = [];

          //Declaracion de los procesos pendientes          

          let obj17 = {
            idPros: 17,
            desProceso: "Crear tabla Autocomplete",
            promiseProceso: $scope.createAutocompleteTB
          };
          $scope.procesosPendientes.push(obj17);

          let obj21 = {
            idPros: 21,
            desProceso: "Crear tabla Retos",
            promiseProceso: $scope.createProductRetosTB
          };
          $scope.procesosPendientes.push(obj21);

          let obj23 = {
            idPros: 23,
            desProceso: "Desbloquear sincronizacion",
            promiseProceso: $scope.unlockSynchronization
          };
          $scope.procesosPendientes.push(obj23);          

          /*proceso de journey*/
          let obj28 = {
            idPros: 28,
            desProceso: "Agregar retosjourney",
            promiseProceso: $scope.crearRetosJourney
          };
          $scope.procesosPendientes.push(obj28);       

          let obj36 = {
            idPros: 36,
            desProceso: "Encripta Informacion tbuser",
            promiseProceso: $scope.encriptarUser
          };
          $scope.procesosPendientes.push(obj36);

          let obj37 = {
            idPros: 37,
            desProceso: "Encripta Informacion tbusermodulos",
            promiseProceso: $scope.encriptarUserModulos
          };
          $scope.procesosPendientes.push(obj37);

          let obj38 = {
            idPros: 38,
            desProceso: "Encripta Informacion tbusermodulos",
            promiseProceso: $scope.encriptarCajeros
          };
          $scope.procesosPendientes.push(obj38);          

          let obj49 = {
            idPros: 49,
            desProceso: "Actualizar Catálogo de Bancos",
            promiseProceso: $scope.actualizaCatalogoBancos
          };
          $scope.procesosPendientes.push(obj49);

          let obj50 = {
            idPros: 50,
            desProceso: "Actualizar Catálogo de Cuentas",
            promiseProceso: $scope.actualizaCatalogoCuentas
          };
          $scope.procesosPendientes.push(obj50);

          let obj55 = {
            idPros: 55,
            desProceso: "Crear tabla tb_movimientos_inventario_offline",
            promiseProceso: $scope.crearmMovimientosInventarioOffline
          };
          $scope.procesosPendientes.push(obj55);

          let obj67 = {
            idPros: 67,
            desProceso: "Quita decimales del ID de inventario",
            promiseProceso: $scope.fixInventarioDecimal
          };
          $scope.procesosPendientes.push(obj67);

          let obj68 = {
            idPros: 68,
            desProceso: "Actualizar Catálogo de Planes Telcel",
            promiseProceso: $scope.actualizaCatalogoPlanesTelcel
          };
          $scope.procesosPendientes.push(obj68);

          let obj69 = {
            idPros: 69,
            desProceso: "Quita decimales del ID de ventas",
            promiseProceso: $scope.fixVentasDecimal
          };
          $scope.procesosPendientes.push(obj69);

          let obj70 = {
            idPros: 70,
            desProceso: "Quita decimales del ID Venta en detalle de ventas",
            promiseProceso: $scope.fixVentasDetalleIdDecimal
          };
          $scope.procesosPendientes.push(obj70);

          let obj71 = {
            idPros: 71,
            desProceso: "Quita decimales del ID Prod en detalle de ventas",
            promiseProceso: $scope.fixVentasDetalleIdProdDecimal
          };
          $scope.procesosPendientes.push(obj71);

          $scope.cargarEstructuraProcesos();

        };
        dbSql.makeInDB(
          "SELECT * FROM tb_procesos",
          [],
          functionSuccess,
          function (err) { console.log("Error al consultar la tabla de procesos.", err); }
        );

      } else {
        console.log("registro_controller", "initEstructuraProcesos|dbSql null");
      }
    };    

    $scope.cargarEstructuraProcesos = function () {
      if ($scope.procesosPendientes.length > 0) {
        var proceso = $scope.procesosPendientes[0];
        $scope.procesosPendientes.splice(0, 1);

        if ($scope.procesosRealizados.indexOf(proceso.idPros) == -1) {
          var promiseProceso = proceso.promiseProceso();
          promiseProceso.then(function (res) {
            var objFiados = {
              id: proceso.idPros,
              descripcion: proceso.desProceso
            };

            dbSql.insertRow("tb_procesos", objFiados, function () {
              console.log("Se agrego nuevo proceso para " + proceso.desProceso);
            });
            $scope.cargarEstructuraProcesos();
          }, function (err) {
            console.log('Error al realizar proceso' + proceso.idPros + ":" + err);
            $scope.cargarEstructuraProcesos();
          });
        }
        else {
          console.log("El proceso ya ha sido ejecutado previamente");
          $scope.cargarEstructuraProcesos();
        }
      }
      else {
        $rootScope.functionLoadApp();
      }
    }    

    $scope.createTableFaltantes = function () {
      var deferred = $q.defer();
      dbSql.makeInDB("CREATE TABLE IF NOT EXISTS tb_distribuidores_externos(id VARCHAR,nombre VARCHAR,enviado INTEGER);", [],
        function () {
          dbSql.makeInDB("CREATE TABLE IF NOT EXISTS tb_auto_complete (id INTEGER  PRIMARY KEY AUTOINCREMENT,tipo INTEGER,valor VARCHAR(300),fecha_uso DATE);", [],
            function () {
              dbSql.makeInDB("CREATE TABLE IF NOT EXISTS tb_retos (id_reto varchar, nombre varchar, fecha_inicio datetime, fecha_fin datetime, oferd_id integer);", [],
                function () {
                  dbSql.makeInDB("CREATE TABLE IF NOT EXISTS tb_retos_detalle (id_detalle INTEGER PRIMARY KEY AUTOINCREMENT, id_reto varchar, prod_id  integer,codigo_barras varchar);", [],
                    function () {
                      console.log("createTableFaltantes", "Se crearon las tablas faltantes");
                      deferred.resolve("Proceso createTableFaltantes Exitoso");
                    },
                    function (err) {
                      console.log("error al crear tabla autocomplete", err);
                      deferred.reject(err);
                    });
                },
                function (err) {
                  console.log("error al crear tabla autocomplete", err);
                  deferred.reject(err);
                });
            },
            function (err) {
              console.log("error al crear tabla autocomplete", err);
              deferred.reject(err);
            });
        },
        function (err) {
          console.log("error al crear tabla distribuidores", err);
          deferred.reject(err);
        });
      return deferred.promise;
    }

    $scope.fixInventarioDecimal = function () {
      let deferred = $q.defer();
      dbSql.makeInDB("SELECT id FROM tb_inventario WHERE id LIKE '%.0%'", [], function (tx, rs) {

        console.log("FIX INVENTARIO", "Quita los decimales: " + rs.rows.length);
        if (rs.rows.length > 0) {
          for (i = 0; i < rs.rows.length; i++) {
            let newID = rs.rows.item(i).id;
            //QUITA DECIMALES
            newID = newID.replace(".0", "");
            let arrayCondition = ["id = ?"];
            let arrayDataCondition = [rs.rows.item(i).id];
            dbSql.updateRows("tb_inventario", { id: newID }, arrayCondition, arrayDataCondition,
              function () {
                console.log("ID corregido: " + newID);
              });
          }
          deferred.resolve("Se corre el proceso correctamente.");
        } else {
          deferred.resolve("Sin registros con decimales.");
        }
      });

      return deferred.promise;
    }

    $scope.fixVentasDecimal = function () {
      let deferred = $q.defer();
      dbSql.makeInDB("SELECT id FROM tb_salidas_ventas_vm WHERE id LIKE '%.0%'", [], function (tx, rs) {

        console.log("FIX VENTAS", "Quita los decimales: " + rs.rows.length);
        if (rs.rows.length > 0) {
          for (i = 0; i < rs.rows.length; i++) {
            let newID = rs.rows.item(i).id;
            //QUITA DECIMALES
            newID = newID.replace(".0", "");
            let arrayCondition = ["id = ?"];
            let arrayDataCondition = [rs.rows.item(i).id];
            dbSql.updateRows("tb_salidas_ventas_vm", { id: newID }, arrayCondition, arrayDataCondition,
              function () {
                console.log("ID corregido: " + newID);
              });
          }
          deferred.resolve("Se corre el proceso correctamente.");
        } else {
          deferred.resolve("Sin registros con decimales.");
        }
      });
      return deferred.promise;
    }

    $scope.fixVentasDetalleIdDecimal = function () {
      let deferred = $q.defer();
      dbSql.makeInDB("SELECT id,idVenta FROM tb_salidas_detalle_ventas_vm WHERE idVenta LIKE '%.0%'", [], function (tx, rs) {

        console.log("FIX VENTAS ID", "Quita los decimales: " + rs.rows.length);
        if (rs.rows.length > 0) {
          for (i = 0; i < rs.rows.length; i++) {
            let newID = rs.rows.item(i).idVenta;
            //QUITA DECIMALES
            newID = newID.replace(".0", "");
            let arrayCondition = ["id = ?"];
            let arrayDataCondition = [rs.rows.item(i).id];
            dbSql.updateRows("tb_salidas_detalle_ventas_vm", { idVenta: newID }, arrayCondition, arrayDataCondition,
              function () {
                console.log("ID corregido: " + newID);
              });
          }
          deferred.resolve("Se corre el proceso correctamente.");
        } else {
          deferred.resolve("Sin registros con decimales.");
        }
      });
      return deferred.promise;
    }

    $scope.fixVentasDetalleIdProdDecimal = function () {
      let deferred = $q.defer();
      dbSql.makeInDB("SELECT id,idProd FROM tb_salidas_detalle_ventas_vm WHERE idProd LIKE '%.0%'", [], function (tx, rs) {

        console.log("FIX VENTAS ID", "Quita los decimales: " + rs.rows.length);
        if (rs.rows.length > 0) {
          for (i = 0; i < rs.rows.length; i++) {
            let newID = rs.rows.item(i).idProd;
            //QUITA DECIMALES
            newID = newID.replace(".0", "");
            let arrayCondition = ["id = ?"];
            let arrayDataCondition = [rs.rows.item(i).id];
            dbSql.updateRows("tb_salidas_detalle_ventas_vm", { idProd: newID }, arrayCondition, arrayDataCondition,
              function () {
                console.log("ID corregido: " + newID);
              });
          }
          deferred.resolve("Se corre el proceso correctamente.");
        } else {
          deferred.resolve("Sin registros con decimales.");
        }
      });
      return deferred.promise;
    }

    $scope.actualizaCatalogoPlanesTelcel = function () {
      let deferred = $q.defer();

      let functionUpdatePlanesTelcelSuccess = function () {

        let objarray = [
          { "Cantidad": "WhatsApp Ilimitado / 70MB Navegacion", "Descripcion": "INTERNET AMIGO 10", "idTipoPlan": 2, "Monto": 10, "SKU": "INT10", "Vigencia": "1 dia" },
          { "Cantidad": "WhatsApp Ilimitado / 200MB Redes Sociales / 140MB Navegacion", "Descripcion": "INTERNET AMIGO 20", "idTipoPlan": 2, "Monto": 20, "SKU": "INT20", "Vigencia": "2 dias" },
          { "Cantidad": "WhatsApp Ilimitado / 300MB Redes Sociales / 220MB Navegacion", "Descripcion": "INTERNET AMIGO 30", "idTipoPlan": 2, "Monto": 30, "SKU": "INT30", "Vigencia": "3 dias" },
          { "Cantidad": "WhatsApp Ilimitado / 750MB Redes Sociales / 500MB Navegacion", "Descripcion": "INTERNET AMIGO 50", "idTipoPlan": 2, "Monto": 50, "SKU": "INT50", "Vigencia": "7 dias" },
          { "Cantidad": "WhatsApp Ilimitado / 1GB Redes Sociales / 700MB Navegacion", "Descripcion": "INTERNET AMIGO 80", "idTipoPlan": 2, "Monto": 80, "SKU": "INT80", "Vigencia": "13 dias" },
          { "Cantidad": "WhatsApp, Redes Sociales Ilimitados / 1.6GB Navegacion", "Descripcion": "INTERNET AMIGO 100", "idTipoPlan": 2, "Monto": 100, "SKU": "INT100", "Vigencia": "15 dias" },
          { "Cantidad": "WhatsApp, Redes Sociales Ilimitados / 2.5GB Navegacion", "Descripcion": "INTERNET AMIGO 150", "idTipoPlan": 2, "Monto": 150, "SKU": "INT150", "Vigencia": "26 dias" },
          { "Cantidad": "WhatsApp, Redes Sociales Ilimitados / 3.5GB Navegacion", "Descripcion": "INTERNET AMIGO 200", "idTipoPlan": 2, "Monto": 200, "SKU": "INT200", "Vigencia": "30 dias" },
          { "Cantidad": "WhatsApp, Redes Sociales Ilimitados / 5GB Navegacion", "Descripcion": "INTERNET AMIGO 300", "idTipoPlan": 2, "Monto": 300, "SKU": "INT300", "Vigencia": "30 dias" },
          { "Cantidad": "WhatsApp, Redes Sociales Ilimitados / 8GB Navegacion", "Descripcion": "INTERNET AMIGO 500", "idTipoPlan": 2, "Monto": 500, "SKU": "INT500", "Vigencia": "30 dias" },
          { "Cantidad": "Voz, SMS, WhatsApp Ilimitados / 50 MB", "Descripcion": "Amigo Sin Limite 10", "idTipoPlan": 3, "Monto": 10, "SKU": "PA10", "Vigencia": "1 dia" },
          { "Cantidad": "Voz, SMS, WhatsApp Ilimitados / 200 MB Redes Sociales", "Descripcion": "Amigo Sin Limite 20", "idTipoPlan": 3, "Monto": 20, "SKU": "PA20", "Vigencia": "2 dias" },
          { "Cantidad": "Voz, SMS, WhatsApp Ilimitados / 160 MB Redes Sociales", "Descripcion": "Amigo Sin Limite 30", "idTipoPlan": 3, "Monto": 30, "SKU": "PA30", "Vigencia": "3 dias" },
          { "Cantidad": "Voz, SMS, WhatsApp Ilimitados / 750 MB Redes Sociales", "Descripcion": "Amigo Sin Limite 50", "idTipoPlan": 3, "Monto": 50, "SKU": "PA50", "Vigencia": "7 dias" },
          { "Cantidad": "Voz, SMS, WhatsApp Ilimitados / 1 GB Redes Sociales", "Descripcion": "Amigo Sin Limite 80", "idTipoPlan": 3, "Monto": 80, "SKU": "PA80", "Vigencia": "13 dias" },
          { "Cantidad": "Voz, SMS, WhatsApp, Redes Sociales Ilimitados", "Descripcion": "Amigo Sin Limite 100", "idTipoPlan": 3, "Monto": 100, "SKU": "PA100", "Vigencia": "15 dias" },
          { "Cantidad": "Voz, SMS, WhatsApp, Redes Sociales Ilimitados", "Descripcion": "Amigo Sin Limite 150", "idTipoPlan": 3, "Monto": 150, "SKU": "PA150", "Vigencia": "26 dias" },
          { "Cantidad": "Voz, SMS, WhatsApp, Redes Sociales Ilimitados", "Descripcion": "Amigo Sin Limite 200", "idTipoPlan": 3, "Monto": 200, "SKU": "PA200", "Vigencia": "30 dias" },
          { "Cantidad": "Voz, SMS, WhatsApp, Redes Sociales Ilimitados", "Descripcion": "Amigo Sin Limite 300", "idTipoPlan": 3, "Monto": 300, "SKU": "PA300", "Vigencia": "30 dias" },
          { "Cantidad": "Voz, SMS, WhatsApp, Redes Sociales Ilimitados", "Descripcion": "Amigo Sin Limite 500", "idTipoPlan": 3, "Monto": 500, "SKU": "PA500", "Vigencia": "30 dias" }
        ];

        for (var position = 0; position < objarray.length; position++) {
          dbSql.insertRow("TelcelPlans", objarray[position], function () { deferred.resolve("Se inserta plan nuevo."); });
        }
      };

      dbSql.makeInDB("DELETE FROM TelcelPlans;", [], functionUpdatePlanesTelcelSuccess, function (err) { deferred.reject(err); });
      return deferred.promise;
    }

    $scope.encriptarUser = function () {
      var deferred = $q.defer();
      dbSql.makeInDB('CREATE TABLE tb_usuariosTemp (usuario text not null primary key ,nombre TEXT ,contrasenia TEXT NOT NULL, correo TEXT, celular TEXT, rol INT NOT NULL , movil_id TEXT , alias_movil TEXT, estatus_usuario TEXT NOT NULL, estatus_sesion TEXT NOT NULL, mac_adress TEXT) ;', [], function (tx, rs) {
        dbSql.makeInDB('SELECT * FROM tb_usuarios', [], function (tx, rs) {

          console.log("Datos encriptar user num", rs.rows.length);
          $scope.contadorInsertEncripUser = 0;
          $scope.totalcontadorEncripUser = rs.rows.length;
          if (rs.rows.length > 0) {
            for (i = 0; i < rs.rows.length; i++) {
              console.log("Data encriptar user", rs.rows.item(i));
              var successEncriptUser = function (dataEncripted, dataObj) {
                console.log("Data encriptar user encriptado", dataEncripted)
                datasTest = {
                  usuario: dataEncripted[0],
                  nombre: dataEncripted[1],
                  contrasenia: dataObj.contrasenia,
                  correo: dataEncripted[2],
                  celular: dataEncripted[3],
                  rol: dataObj.rol,
                  movil_id: dataObj.movil_id,
                  alias_movil: dataEncripted[4],
                  estatus_usuario: dataObj.estatus_usuario,
                  estatus_sesion: dataObj.estatus_sesion,
                  mac_adress: dataEncripted[5]
                };
                console.log("Data encriptar user insert", datasTest)
                dbSql.insertRow("tb_usuariosTemp", datasTest, function () {
                  $scope.contadorInsertEncripUser++;
                  if ($scope.contadorInsertEncripUser == $scope.totalcontadorEncripUser) {
                    dbSql.makeInDB('DROP TABLE tb_usuarios;', [], function (tx, rs) {
                      dbSql.makeInDB('ALTER TABLE tb_usuariosTemp RENAME TO tb_usuarios;', [], function (tx, rs) {
                        deferred.resolve("Encriptacion Table User");
                      });
                    });
                  }
                });
              }
              var failEncriptUser = function () {
                console.log("Falla encriptacion user");
                deferred.reject("Falla encriptacion user");
              }
              var arrayData = [rs.rows.item(i).usuario, rs.rows.item(i).nombre, rs.rows.item(i).correo, rs.rows.item(i).celular, rs.rows.item(i).alias_movil, rs.rows.item(i).mac_adress];
              dataObj = {
                contrasenia: rs.rows.item(i).contrasenia,
                rol: rs.rows.item(i).rol,
                movil_id: rs.rows.item(i).movil_id,
                estatus_usuario: rs.rows.item(i).estatus_usuario,
                estatus_sesion: rs.rows.item(i).estatus_sesion,
              };
              encriptarThread(arrayData, successEncriptUser, failEncriptUser, dataObj);
            }
          }
          else {
            deferred.resolve("Encriptacion Table User");
            dbSql.makeInDB('DROP TABLE tb_usuarios;', [], function (tx, rs) {
              dbSql.makeInDB('ALTER TABLE tb_usuariosTemp RENAME TO tb_usuarios;', [], function (tx, rs) {
                deferred.resolve("Encriptacion Table User");
              });
            });
          }
        });
      });
      return deferred.promise;
    }

    $scope.encriptarUserModulos = function () {
      var deferred = $q.defer();
      dbSql.makeInDB('SELECT * FROM tb_usuarios_modulos group by usuario', [], function (tx, rs) {

        console.log("Datos encriptar user num", rs.rows.length);
        for (i = 0; i < rs.rows.length; i++) {
          console.log("Data encriptar user", rs.rows.item(i));
          var successEncriptUser = function (dataEncripted, idUsuarioDecript) {
            var arrayCondition = ["usuario = ?"];
            var arrayDataCondition = [idUsuarioDecript];
            dbSql.updateRows("tb_usuarios_modulos", { usuario: dataEncripted[0] }, arrayCondition, arrayDataCondition,
              function () {
                console.log("encriptacion completada");
              });
          }
          var failEncriptUser = function () {
            console.log("Falla encriptacion user");
            deferred.reject("Falla encriptacion user");
          }
          var arrayData = [rs.rows.item(i).usuario];
          encriptarThread(arrayData, successEncriptUser, failEncriptUser, rs.rows.item(i).usuario);
        }
        deferred.resolve("Encriptacion Table User");
      });
      return deferred.promise;
    }

    $scope.encriptarCajeros = function () {
      var deferred = $q.defer();
      dbSql.makeInDB('SELECT * FROM tb_usuarioVM', [], function (tx, rs) {

        console.log("Datos encriptar user num", rs.rows.length);
        for (i = 0; i < rs.rows.length; i++) {
          console.log("Data encriptar user", rs.rows.item(i));
          if (rs.rows.item(i).usuarioCajero) {
            var arrayCondition = ["usuario = ?"];
            var arrayDataCondition = [rs.rows.item(i).usuario]
            dbSql.updateRows("tb_usuarioVM", { usuarioCajero: rs.rows.item(i).usuario }, arrayCondition, arrayDataCondition,
              function () {
                console.log("encriptacion completada de usuario Cajero");
              });
          }
        }
        deferred.resolve("Encriptacion Table User");
      });
      return deferred.promise;
    }

    $scope.actualizaCatalogoBancos = function () {
      var deferred = $q.defer();

      var functionUpdateBancosSuccess = function () {

        var objarray = [
          { 'banco_id': 1, 'ban_nombre': 'BBVA BANCOMER', 'ban_descripcion': 'BBVA BANCOMER' },
          { 'banco_id': 6, 'ban_nombre': 'BANORTE', 'ban_descripcion': 'BANORTE' }
        ];

        for (var position = 0; position < objarray.length; position++) {
          dbSql.insertRow("tb_bancos_vm", objarray[position], function () { deferred.resolve("Se inserto Banco nuevo."); });
        }
      };

      dbSql.makeInDB("DELETE FROM tb_bancos_vm;", [], functionUpdateBancosSuccess, function (err) { deferred.reject(err); });
      return deferred.promise;
    }

    $scope.actualizaCatalogoCuentas = function () {
      var deferred = $q.defer();

      var functionUpdateCuentasSuccess = function () {

        var objarray = [
          { 'id_cuenta': 12, 'numeroCuenta': '1071041620', 'nombre': 'EYPAGO SAPI DE CV	', 'sucursal': '', 'clabe': '072180010710416204', 'observaciones': '', 'idBanco': '6', 'tipo': '0' },
          { 'id_cuenta': 13, 'numeroCuenta': '0185213584', 'nombre': 'ULTIMATE MOBILE SOLUTIONS SAPI DE CV', 'sucursal': '', 'clabe': '012650001852135845', 'observaciones': '', 'idBanco': '1', 'tipo': '0' }
        ];

        for (var position = 0; position < objarray.length; position++) {
          dbSql.insertRow("tb_catalogo_cuentas_vm", objarray[position], function () { deferred.resolve("Se inserto Cuenta nueva."); });
        }
      };

      dbSql.makeInDB("DELETE FROM tb_catalogo_cuentas_vm;", [], functionUpdateCuentasSuccess, function (err) { deferred.reject(err); });
      return deferred.promise;
    }        

    $scope.createAutocompleteTB = function () {
      var deferred = $q.defer();
      console.log("registro_controller", ".:autocompleteTB:.");
      var queryAutocompleteTB = "CREATE TABLE IF NOT EXISTS tb_auto_complete (id INTEGER  PRIMARY KEY AUTOINCREMENT,tipo INTEGER,valor VARCHAR(300),fecha_uso DATE);";
      dbSql.makeInDB(queryAutocompleteTB, [],
        function (tx, rs) {
          console.log("registro_controller | autocompleteTB", rs);
          deferred.resolve("Crear tabla Autocomplete");
        },
        function (err) {
          console.log("Error al crear tabla de versiones", err);
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    $scope.crearmMovimientosInventarioOffline = function () {
      var deferred = $q.defer();
      var queryMovimientosInventarioOfflineTB = "CREATE TABLE IF NOT EXISTS tb_movimientos_inventario_offline (idMovimiento TEXT, objeto TEXT);";
      dbSql.makeInDB(
        queryMovimientosInventarioOfflineTB,
        [],
        function (tx, rs) { console.log("registro_controller | movimientos inventario_offline", rs); deferred.resolve("Se creo correctamente tb_movimientos_inventario_offline"); },
        function (err) { console.log("Error al crear tabla de offline", err); deferred.reject(err); }

      );
      return deferred.promise;
    };    

    $scope.crearRetosJourney = function () {
      var deferred = $q.defer();
      var queryRetosJourney = "CREATE TABLE IF NOT EXISTS tb_retos_journey (id  INTEGER  PRIMARY KEY AUTOINCREMENT, objeto TEXT);";
      dbSql.makeInDB(
        queryRetosJourney,
        [],
        function (tx, rs) {
          console.log("retos_journey | retos_journey", rs); deferred.resolve("Se creo correctamente retos_journey");
        },
        function (err) { console.log("Error al crear tabla de offline", err); deferred.reject(err); }

      );
      return deferred.promise;
    };

    $scope.createProductRetosTB = function () {
      var deferred = $q.defer();
      console.log("registro_controller", ".:CreateTB_Productos_Retos:.");
      var queryRetosTB = "CREATE TABLE IF NOT EXISTS tb_retos(id_reto varchar, nombre varchar, fecha_inicio datetime, fecha_fin datetime, oferd_id integer);";
      var queryRetosDetallista = "CREATE TABLE IF NOT EXISTS tb_retos_detalle(id_detalle INTEGER PRIMARY KEY AUTOINCREMENT, id_reto varchar, prod_id  integer,codigo_barras varchar);";
      dbSql.makeInDB(queryRetosTB, [],
        function (tx, rs) {
          dbSql.makeInDB(queryRetosDetallista, [],
            function (tx, rs) {
              console.log("registro_controller | RetosTB", rs);
              deferred.resolve("Se creo correctamente tb_retos y tb_retos_detalle");
            },
            function (err) {
              console.log("Error al crear tabla de productos retos detallista", err);
              deferred.reject(err);
            }
          );
          console.log("registro_controller | RetosTB", rs);
        },
        function (err) {
          console.log("Error al crear tabla de retos", err);
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    $scope.unlockSynchronization = function () {
      var deferred = $q.defer();
      console.log("Update tabla Synchronization");
      dbSql.makeInDB("UPDATE Synchronization SET object = replace(replace( object, '[{','{'), '}}]' ,'}}') where type='inventario'", [],
        function (tx, rs) {
          console.log("registro_controller | unlockSynchronization", rs);
          deferred.resolve("desbloquear sincronizacion");
        },
        function (err) {
          console.log("Error al actualizar tabla Synchronization unlockSynchronization", err);
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }       

    var guardarVersion = function () {
      let isAndroid = (device.platform == "Android" || device.platform == "android");
      dbSql = new DBSQLite("MyDB", isAndroid);
      dbSql.updateRows("versionApp", { status: false }, [], [],
        function () {
          var objVersionApp = {
            versionApp: versionApp,
            status: true
          };
          dbSql.insertRow("versionApp", objVersionApp, function () {
            $scope.initEstructuraProcesos();
          });
        });
    };    

    $scope.continuarLogin = function () {
      let isAndroid = (device.platform == "Android" || device.platform == "android");
      dbSql = new DBSQLite("MyDB", isAndroid);

      $scope.initEstructuraProcesos();
      $rootScope.porcentaje = "";
      if (!$rootScope.$$phase)
        $rootScope.$apply();
    };

    $rootScope.functionLoadApp = function () {
      console.log("Funcion Success Query");
      if (dbSql != null) {
        var functionSuccess = function (tx, rs) {
          if (rs.rows.length > 0) {
            var fSuccessD = function (respArray) {
              let functionLoginApp = function () {
                var infoObject = {};
                infoObject.pn = rs.rows.item(0).pin;
                infoObject.saldoBE = rs.rows.item(0).saldoBE;
                infoObject.saldoCO = rs.rows.item(0).saldoCO;
                infoObject.usuarioCajero = (respArray[3]) ? respArray[3] : "";
                infoObject.userEncripted = rs.rows.item(0).usuario;
                infoService.macAddress = (rs.rows.item(0).mac_address) ? rs.rows.item(0).mac_address : null;
                $rootScope.nombreMacario = respArray[1];
                $rootScope.aliasDispositivoMacario = respArray[0];

                var arrayData = [rs.rows.item(0).cipherKey, rs.rows.item(0).appd00Id, rs.rows.item(0).alias, rs.rows.item(0).usuario];
                $rootScope.addInfoService(arrayData, infoObject, respArray[0], false);
              }
              if ($rootScope.networkStatusConnection && !rs.rows.item(0).usuarioCajero) {
                //Se inicializa firebase con tienda
                $rootScope.initFirebase(function () {
                  var refExistDevice = firebase.database().ref("Tiendas/" + respArray[0] + "/configuraciones/sesiones/appd00/devices/");
                  refExistDevice.once("value", function (snapshot) {
                    if (snapshot.exists()) {
                      let dataDevices = snapshot.val();
                      let arrayDevicesSesion = [];
                      arrayDevicesSesion = Object.keys(dataDevices);
                      if (arrayDevicesSesion.indexOf(respArray[2]) > -1) {
                        functionLoginApp();
                      }
                      else {
                        datasTest = {
                          openSession: false,
                        };
                        var arrayCondition = ["openSession = ?"];
                        var arrayDataCondition = [true];
                        dbSql.updateRows("tb_tiendas_usuario", datasTest, arrayCondition, arrayDataCondition, function () {
                          navigator.splashscreen.hide();  //Cerrar splash                 
                          $location.path("/registro");
                          $scope.$apply();
                          $("#modalLoading").modal('hide');
                        });
                      }
                    }
                    else {
                      functionLoginApp();
                    }
                  });
                }, respArray[0]);
              }
              else {
                functionLoginApp();
              }
            }
            var arrayData = [rs.rows.item(0).tiendaId, rs.rows.item(0).establecimiento, rs.rows.item(0).appd00Id];
            if (rs.rows.item(0).usuarioCajero)
              arrayData.push(rs.rows.item(0).usuarioCajero);
            desencriptarThread(arrayData, fSuccessD, $scope.errorLogin);
          } else {
            $rootScope.initFirebase();//Se inicializa en anonimo
            navigator.splashscreen.hide(); //Cerrar splash
            $location.path("/registro");
            $scope.$apply();
            $("#modalLoading").modal('hide');
          }
        };
        console.log("Generar consulta");
        dbSql.makeInDB('SELECT *, (SELECT mac_address FROM tb_usuarioVM WHERE mac_address != "" LIMIT 1) as mac_address FROM tb_usuarioVM us JOIN tb_tiendas_usuario tus on us.id = tus.id where openSession = ?', [true], functionSuccess, $scope.errorLogin);
      } else {
        infoService.error = true;
        infoService.descripcionError = "No se cargo SQLite";
        $scope.errorLogin("No se cargo SQLite");
      }
    }

    $rootScope.addInfoService = function (arrayData, infoObject, tiendaId, isFirstLogin, callback = null) {
      var fSuccessD = function (respArray, info) {
        infoService.pn = info.pn;
        infoService.key = respArray[0];
        infoService.idUsuarioOrigen = respArray[1];
        infoService.idAppMovil = idAppMovil;
        infoService.versionApp = versionApp;
        infoService.idTienda = tiendaId;
        infoService.alias = respArray[2];
        infoService.saldoBE = info.saldoBE;
        infoService.saldoCO = info.saldoCO;
        infoService.saldoBAT = (info.saldoBAT ? info.saldoBAT : null);
        infoService.saldoModelo = (info.saldoModelo ? info.saldoModelo : null);
        infoService.saldoRed = (info.comisionesRed ? info.comisionesRed : null);
        infoService.usuario = respArray[3];
        infoService.usuarioCajero = info.usuarioCajero;

        //Variables de red
        let infoRed = localStorage.getItem('infoRed');
        if (infoRed) {
          let objInfoRed = JSON.parse(infoRed);
          if (objInfoRed && objInfoRed.idRed && objInfoRed.noNivel) {
            infoService.idRed = objInfoRed.idRed;
            infoService.idNivel = objInfoRed.noNivel;
          }
        }

        $rootScope.PermisoPerfil = (infoService.usuarioCajero) ? false : true;
        $rootScope.usu = respArray[3];
        idTienda = infoService.idTienda;

        if (!$rootScope.startToken) {
          $rootScope.tokenSyn();
        }

        //Validar TPV Roja
        if (infoService.alias.indexOf('CS10') !== -1) {
          $rootScope.isTPVSmartPOS = true;
        }

        //Verificar si existe MacAddress
        if (typeof infoService.macAddress == 'undefined' || infoService.macAddress == null || infoService.macAddress == "") {
          $rootScope.getMacAddress(isFirstLogin);
        } else {
          //$("#modalLoading").modal('hide');
          $rootScope.isFirstLogin = isFirstLogin;
          $rootScope.startSynchronize = true;
          if (!$scope.$$phase) $scope.$apply();
          if (callback != null) {
            callback();
          }
          else {
            navigator.splashscreen.hide();//Cerrar splash
            $location.path("/home");
            if (!$rootScope.$$phase) $rootScope.$apply();
          }
        }
      }
      var fErrorD = function () {
        $scope.errorLogin("No se pudo obtener los valores")
      }
      desencriptarThread(arrayData, fSuccessD, fErrorD, infoObject);
    }

    $rootScope.getMacAddress = function (isFirstLogin, callback = null) {
      dbSql.makeInDB('SELECT mac_address FROM tb_usuarioVM WHERE mac_address != "" LIMIT 1', [], function (tx, rs) {
        if (rs.rows.length > 0) {
          infoService.macAddress = rs.rows.item(0).mac_address;
          if (callback == null) {
            $scope.saveMacAddress(isFirstLogin);
          } else {
            callback();
          }
        } else {
          window.MacAddress.getMacAddress(
            function (macAddress) {
              if (macAddress == "02:00:00:00:00:00" || macAddress == "00:00:00:00:00:00") {
                if (device.uuid && device.uuid != "") {
                  infoService.macAddress = device.uuid;
                  if (callback == null) {
                    $scope.saveMacAddress(isFirstLogin);
                  } else {
                    callback();
                  }
                } else {
                  $scope.errorLogin('<strong>¡Error!</strong> Dispositivo no compatible, no se obtiene llave única.');
                }
              } else {
                infoService.macAddress = macAddress;
                if (callback == null) {
                  $scope.saveMacAddress(isFirstLogin);
                } else {
                  callback();
                }
              }
            },
            function (fail) {
              $scope.errorLogin('<strong>¡Error!</strong> Dispositivo no compatible, no se obtiene llave única.');
            }
          );
        }
      });

    }

    $scope.saveMacAddress = function (isFirstLogin) {
      dbSql.makeInDB("update tb_usuarioVM set mac_address = '" + infoService.macAddress + "' where id = 1", [], function (rx, tx) {
        $("#modalLoading").modal('hide');
        $rootScope.isFirstLogin = isFirstLogin;
        $rootScope.startSynchronize = true;
        navigator.splashscreen.hide(); //Cerrar splash
        $location.path("/home");
        $scope.$apply();
      }, function (err) {
        console.log("Error al editar tb_usuarioVM", err);
      });
    }

    //Inicia Carga de la app evitando que se duplique con la bandera de "startFunctionLoadApp"
    function iniciaCarga() {
      if (!startFunctionLoadApp) {
        startFunctionLoadApp = true;

        let pathDatabase = null;
        //Valida si cuenta con la ruta de la base de datos
        if (localStorage.getItem("pathDatabase")) {
          pathDatabase = localStorage.getItem("pathDatabase") + "2";
        } else {
          var storeDB = cordova.file.dataDirectory; 
          var pathFileDB = "../app_webview/Default/databases/file__0/";
          //Cambia Directorio si no es android
          if (device.platform != "Android" && device.platform != "android") {
            pathFileDB = "../WebKit/LocalStorage/file__0/";
          }
          pathDatabase = storeDB + pathFileDB + "2";
        }

        //Consulta si existe el archivo
        window.resolveLocalFileSystemURL(pathDatabase,
          function () {
            //Sigue con el proceso de carga
            $scope.continuarLogin();
          },
          function () {
            $scope.initPrecarga();
          }
        );
      }
    }
  });
}); //fin controller
