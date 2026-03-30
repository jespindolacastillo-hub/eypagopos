app.controller('telepeajesController', ['$scope', '$location', '$rootScope', '$recursosVM','$modalVM','$Validate','configAnalytics', "$scanCB", function($scope, $location, $rootScope, $recursosVM,$modalVM,$Validate,configAnalytics, $scanCB) {
   $rootScope.direccion = $location.path();
   $rootScope.viewSidebar = true;
   $rootScope.blockBackkeyDownAccion = 1;
   $scope.viewForm = false;
   $scope.disabledTelepeajes = true;
   $rootScope.ventaTelepeajes = {};
   $scope.viewContentEnvio = true;
   $scope.viewEnvioTelefono = true;
   $scope.viewEnvioCorreo = false;
   $scope.catalogoTelepeajes = [];
   $scope.comprobante = {
     'correoEnvio':'',
     'telefonoEnvio':''
   };
   if (!$rootScope.$$phase) $rootScope.$apply();

  $rootScope.backHeader=function(){
    window.location = "#home";
  }

	$scope.getHeightFormulario =function()
  {
      var height = $(window).height();
      var heightSaldos = ($('.headerSaldos').height()*100)/height;
      $scope.heightFormulario = (66+21.25-heightSaldos)+"vh";
			if (!$rootScope.$$phase) $rootScope.$apply();
  }

  $scope.getTelepeajes = function(){
 		if(dbSql!=null){
 			var arrayColumns=["*"];
 			var condition="";
 			var arrayData = [];

 			var functionSuccess= function(tx, rs) {
        console.log(rs);
 				for (var i = 0; i < rs.rows.length; i++) {
 					var objService = rs.rows.item(i);
 					$scope.catalogoTelepeajes.push(objService);
 				}
 				if (!$rootScope.$$phase) $rootScope.$apply();
 			};

 			var functionError = function(err)
 			{
 				console.log("Error obtener tb_telepeajes",err);
 			}

 			dbSql.selectRows("tb_telepeajes", arrayColumns, condition, arrayData, functionSuccess,functionError);

 		}
 		else {
 			console.log("No se pudo obtener tb_telepeajes: No existe dbsql");
 		}
 	}

	$scope.goMosaicoTelepeajes = function(){
    $scope.viewForm = false;
    $rootScope.blockBackkeyDownAccion = 1;
		$scope.objTelepeaje ={};
	  $scope.ventaTelepeajes = {};
		$scope.disabledTelepeajes = true;
		if (!$rootScope.$$phase) $rootScope.$apply();
  };

	$scope.addToSaleTelepeajes= function(obj){
		 $scope.objTelepeaje = obj;
		 $scope.viewForm = true;
	   $rootScope.blockBackkeyDownAccion = 0;
		 $scope.imgCarrier = obj.urlLogo;
		 $scope.disabledTelepeajes = false;
     if(obj.Type == 'PUV'){
       $scope.telepeajePlaceHolderRef = "9 dígitos";
       $scope.telepeajeTipoRef = "tel";
       if($rootScope.isTPV){
          $scope.telepeajeLongRef = 14;
       }else{
          $scope.telepeajeLongRef = 9;
       }
     }else{
       $scope.telepeajePlaceHolderRef = "TAG";
       $scope.telepeajeTipoRef = "text";
       $scope.telepeajeLongRef = 50;
     }
     if (!$rootScope.$$phase) $rootScope.$apply();
	}

  $scope.scanCodeReferencia = function() {
      cordova.plugins.diagnostic.requestCameraAuthorization(function(status) {
    	$rootScope.blockBackkeyDown = true;
          
        var paramScanCode = {};
		paramScanCode.continuousMode = false;
		paramScanCode.isActiveScandit = false;//($scope.configuracionesGlobales && $scope.configuracionesGlobales.scandit)? true : false;
		$scanCB.scanCode(function(resp){
			setTimeout(function () {
				$rootScope.blockBackkeyDown = false;
			}, 1000);
			$rootScope.ventaTelepeajes.codigo = resp;
			if (!$scope.$$phase) $scope.$apply();
		},function(){
			$scope.errorShow(" <strong>¡Ups!</strong> No fue posible leer el código de barras.");
		}, paramScanCode);
      }, function(error) {
          $scope.errorShow("Lo sentimos, la cámara de Android ha encontrado un problema. Intente dar permisos en Ajustes > Aplicaciones > AppD00 > Permisos.")
      });
  }

  $scope.generatePaymentTelepeajes = function() {
      document.activeElement.blur();
      $scope.disabledTelepeajes = true;
      $( ".download_text" ).html( "Procesando Transacción..." );
      $('#modalLoading').modal('show');
			if (!$rootScope.$$phase) $rootScope.$apply();

			var failFunction = function(msg) {
			     $scope.disabledTelepeajes = false;
           $('#modalLoading').modal('hide');
					 if (!$rootScope.$$phase) $rootScope.$apply();
					 if (msg)
					      $scope.messageShow(msg);
			};

      if ($rootScope.ventaTelepeajes.codigo != '' && $rootScope.ventaTelepeajes.codigo) {
          var functionParam = function(param) {
              $scope.objTelepeaje.idVenta = new Date().getTime();
              var cont = {
                  "transaccion": {
                      "infoTransaccion": {
                          "type": $scope.objTelepeaje.Type,
                          "idTipoPago": 1,
                          "idTransSwitch": generateIdTransaction(infoService.idUsuarioOrigen)
                      },
                      "versionComisiones": versionComisiones,
                      "aliasUsuarioOrigen": infoService.alias,
                      "idUsuarioOrigen": parseInt(infoService.idUsuarioOrigen),
                      "sku": $scope.objTelepeaje.SKU,
                      "referencia": $rootScope.ventaTelepeajes.codigo,
                      "subTotal": parseFloat($scope.objTelepeaje.Precio),
                      "comision": parseFloat($scope.objTelepeaje.Comision),
                      "total": (parseFloat($scope.objTelepeaje.Precio) + parseFloat($scope.objTelepeaje.Comision)),
                      "ventaId": $scope.objTelepeaje.idVenta,
                      "bolsaTA": "0"
                  }
              };
              console.log(cont);

              var cantidadIntentos = 12;
              var intento = 0;
              var requestTelepeajes = null;

              var fSuccess = function(ContEncripter) {

                  if(requestTelepeajes == null){
                      requestTelepeajes = {
                          "request": {
                              "cont": ContEncripter,
                              "param": param
                          }
                      };
                  }

                  if(intento<cantidadIntentos){
                      intento++;
                      var tiempoEspera;
                      if(intento > 1){
                          tiempoEspera = 10000;//10 Segundos
                          console.log("Espera para enviar reintento " + tiempoEspera + "milis");
                      }else{
                          tiempoEspera = 0;
                      }

                      var successTransactionTelepeajes = function(objService) { //Aquí me quede
                          if (objService.response.error && objService.response.error != "false") {
                              if(objService.response.idError === "-3"){//Transaccion en proceso
                                  fSuccess(ContEncripter);
                              }else{
                                  failFunction("¡Error " + objService.response.idError + "! " + objService.response.msg);
                              }
                          } else {
                              var fSuccessD = function(registroResp) {
                                  var objResp = JSON.parse(registroResp).trans_fertech ? JSON.parse(registroResp).trans_fertech:JSON.parse(registroResp).transaccion;

																	$scope.responseTelepeaje= {
                                      authCarrier: objResp.authCarrier,
    																	referencia: $rootScope.ventaTelepeajes.codigo,
    																	folio: objResp.folio,
    																	subTotal: objResp.subTotal,
    																	hora: objResp.hora,
                                      comision: objResp.comision,
    																	total:parseInt(objResp.total),
                                      descripcion: $scope.objTelepeaje.Nombre
    															};

                                  $('#modalLoading').modal('hide');
                                  infoService.saldoBE = parseFloat(objResp.saldo);
                                  $rootScope.saldoBE = infoService.saldoBE;
                                  $scope.ProcesoInternoVenta();
                              }
                              desencriptarThread(objService.response.msg, fSuccessD, failFunction, null, null, infoService.key);

                          }
                      }
                      setTimeout(function () {
                          servicioPOSTTelepeajes(JSON.stringify(requestTelepeajes), successTransactionTelepeajes, fSuccess,150*1000);
                      }, tiempoEspera);
                  }else{
                      failFunction("<strong>¡Ups!</strong> Verifique la información.");
                  }
              }
              encriptarThread(JSON.stringify(cont), fSuccess, failFunction, null, "", infoService.key);
          }

          getNewParamServiceThreadLamda(failFunction, functionParam, passphrase);

      } else {
          failFunction("<strong>¡Ups!</strong> Verifique la información.");
      }
  }

	$scope.ProcesoInternoVenta = function() {
      let date = new Date();
	    let fecha = date.getFullYear() + "-" + twoDigitNumber(date.getMonth() + 1) + "-" + twoDigitNumber(date.getDate()) + " " + twoDigitNumber(date.getHours()) + ":" + twoDigitNumber(date.getMinutes()) + ":" + twoDigitNumber(date.getSeconds()) + "." + (String(date.getMilliseconds())).substring(0, 2);
			var objProducts = {
          idVenta               : String(parseInt($scope.objTelepeaje.idVenta)),
					idProd								: $scope.objTelepeaje.SKU,
					cantidad							: 0,
					PrecioVenta						: $scope.objTelepeaje.Precio,
					PrecioCompra					: 0,
					gananciaNeta					: 0,
					descuento							: 0,
					subtotal							: $scope.responseTelepeaje.subTotal,
					total									: $scope.responseTelepeaje.total,
					idSalidaGranel				: 0,
					productoExistencia		: 0,
					rotacion							: 0,
					totalComisionTarjeta	: 0,
					idOferta							: 0,
					idOdp									: 0,
					numOfertas						: 0,
					reembolsoTotal				: 0,
					numeroReembolso				: 0,
					fraudeId							: 0,
					idPaquete							: 0,
					nombre								: $scope.objTelepeaje.Nombre
			};

			var ventaNueva = {
					"id": $scope.objTelepeaje.idVenta,
					"idCajero": -1,
					"total": (parseFloat($scope.objTelepeaje.Precio) + parseFloat($scope.objTelepeaje.Comision)),
					"tipoPago": "1",
					"fecha": fecha,
					"upload": false,
					"numIntentos": 0,
					"cambio": 0,
					"pago": (parseFloat($scope.objTelepeaje.Precio) + parseFloat($scope.objTelepeaje.Comision)),
					"ganancia": 0,
					"comision": 0,
					"tieneOfertas": false,
					"idTransaccion": 0,
					"idDevice": device.uuid,
					"nombreDevice": infoService.alias,
					"idShopper": 0,
					"idMecanicaLealtad": 0,
					"isVentaGanador": false,
					"noTeHagasGuey": 0,
					"lectorId":0
			};

			$scope.generaComprobanteCompra(ventaNueva);
			$scope.GuardarVenta(objProducts,ventaNueva);
      $scope.AddSaleFirebase(objProducts,ventaNueva);
		}

		$scope.GuardarVenta = function(objectsProducts,ventaNueva){
	    var fSuccess = function(tx, rs) {
	        var funcSucc = function() {
	            $scope.sendTPVSale(ventaNueva);
	            $scope.goMosaicoTelepeajes();
	        }

	        dbSql.insertRow("tb_salidas_detalle_ventas_vm", objectsProducts, funcSucc);
	    };
	    dbSql.insertRow("tb_salidas_ventas_vm", ventaNueva, fSuccess);
	  }

		$scope.sendTPVSale = function(ventaNueva) {
	    let objVenta = {};
	    objVenta.id = ventaNueva.id;
	    objVenta.fecha_hora = ventaNueva.fecha;
	    objVenta.cajero = ventaNueva.idCajero;
	    objVenta.total = 0;
	    objVenta.intento = 0;
	    objVenta.tipoPago = ventaNueva.tipoPago;
	    objVenta.comision = ventaNueva.comision;
	    objVenta.generoEdad_id = 0;
	    objVenta.idTransaccion = ventaNueva.idTransaccion;
	    objVenta.producto = [];
	    objVenta.noTeHagasWey = ventaNueva.noTeHagasGuey

	    var objSinc = {
	        type: "venta",
	        timestamp: objVenta.fecha_hora,
	        object: JSON.stringify(objVenta)
	    };

	      var functionSuccess = function() {
	          $scope.sendSaleProcess();
	      }
	      dbSql.insertRow("Synchronization", objSinc, functionSuccess);
	  }

		//Funciones comprobante
		$scope.changeEnvioCorreo = function() {
				$scope.viewEnvioCorreo = true;
				$scope.viewEnvioTelefono = false;
				$scope.comprobante.telefonoEnvio = "";
				$scope.comprobante.correoEnvio = "";

		}

		$scope.changeEnvioTelefono = function() {
				$scope.viewEnvioCorreo = false;
				$scope.viewEnvioTelefono = true;
				$scope.comprobante.telefonoEnvio = "";
				$scope.comprobante.correoEnvio = "";
		}

		$scope.validarDatosComprobante = function() {
				var validaEnvio = true;
				if ($scope.viewContentEnvio) {

						if ($scope.viewEnvioCorreo && $scope.comprobante.correoEnvio == "") {
								console.log("entro correo vacio");
								validaEnvio = false;
						}
						if ($scope.viewEnvioCorreo && !$Validate.isMail($scope.comprobante.correoEnvio)) {
								console.log("entro valida correo");
								validaEnvio = false;
						}
						if ($scope.viewEnvioTelefono && String($scope.comprobante.telefonoEnvio) == "") {
								console.log("entro telefono vacio");
								validaEnvio = false;
						}
						if ($scope.viewEnvioTelefono && !$Validate.isNumber($scope.comprobante.telefonoEnvio, false, true)) {
										validaEnvio = false;
								}
						if ($scope.viewEnvioTelefono && String($scope.comprobante.telefonoEnvio).length != 10) {
								console.log("entro tamaño telefono");
								validaEnvio = false;
						}
				}
				if (validaEnvio) {
						$('#modal-comprobante').modal('hide');
						$scope.enviarComprobanteCompra();
				} else {
						$rootScope.warningMessage("<br> Ingrese sus datos de envio correctamente.");
				}
		}

		$scope.modalComprobante = function(){
			$("#modal-successTelepeajes").modal('hide');
			$('#modal-comprobante').modal('show');
		};

		$scope.closeModalComprobante = function()
		{
				$('#modal-comprobante').modal('hide');
		};

		$scope.generaComprobanteCompra = function(ventaNueva) {
				var fechaHora = ventaNueva.fecha.split(" ");
				var hora = fechaHora[1].split(".")[0];
				var subtotalIVA = 0;
				var listaProducto = [];
				var productoTicket = {
						"id_prod": (-1),
						"importe": $scope.responseTelepeaje.total,
						"unidad": "PZA",
						"precioUnitario": parseFloat($scope.responseTelepeaje.total).toFixed(2),
						"cantidad": 1,
						"descripcion": $scope.responseTelepeaje.descripcion
				}
				listaProducto.push(productoTicket);
				var totalDescuento = 0;
				var subTotalFin = $scope.responseTelepeaje.total;
				subTotalFin = subTotalFin - totalDescuento;
				var subtotal = subTotalFin / 1.16;
				subtotal = parseFloat(subtotal).toFixed(2);
				var iva = subTotalFin - subtotal;
				var usuarioTicket = (infoService.usuarioCajero) ? infoService.usuarioCajero : "Administrador";
				var dataTicket = {
						"authCarrier":$scope.responseTelepeaje.authCarrier,
						"tienda": $scope.nombreMacario,
						"folioVenta": $scope.responseTelepeaje.folio,
						"fecha": fechaHora[0],
						"hora": hora,
						"subtotal": subtotal,
						"iva": parseFloat(iva.toFixed(2)),
						"total": (parseFloat(subTotalFin)).toFixed(2),
						"pieCorreo": "Gracias por su compra&lt;br&gt;",
						"tipoDePago": "Efectivo",
						"vendedor": usuarioTicket,
						"productos": listaProducto,
						"descuento": parseFloat(totalDescuento.toFixed(2)),
						"esFiado": "none",
						"cliente": ""
				};
				console.log("DataTicket", dataTicket);
				$scope.dataEnvioComprovante = dataTicket;

				$("#modal-successTelepeajes").modal('show').on('hidden.bs.modal', function() {
					$scope.objectDataServicePayment = {};
					$rootScope.blockBackkeyDown = false;
				});
		}

		$scope.enviarComprobanteCompra = function() {
				if (!$scope.viewContentEnvio) return;
				var tipoServicio = 0;
				var referencia = "";
				var claveFormato = "";
				if ($scope.viewEnvioCorreo) {
						tipoServicio = 1;
						referencia = $scope.comprobante.correoEnvio;
						claveFormato = 'TicketEPP';
						if (dbSql != null) {

								var queryEmailSuccess = function(tx, rs) {
										if (rs.rows.length == 0) {
												dbSql.makeInDB("INSERT INTO tb_auto_complete (valor,tipo,fecha_uso) values ('" + $scope.comprobante.correoEnvio + "',1,'" + $scope.formatDate(new Date(), "yyyy-mm-dd hh:mm:ss") + "');", [], null);
										}
								};

								dbSql.makeInDB("SELECT * FROM tb_auto_complete WHERE  tipo = 1 AND valor ='" + $scope.comprobante.correoEnvio + "';", [], queryEmailSuccess);

						}
				}
				if ($scope.viewEnvioTelefono) {
						tipoServicio = 2;
						referencia = String($scope.comprobante.telefonoEnvio);
						claveFormato = '46';

						//GUARDA TELEFONO NUEVO EN TABLA AUTOCOMPLETE
						if (dbSql != null) {

								var queryPhoneSuccess = function(tx, rs) {
										if (rs.rows.length == 0) {
												dbSql.makeInDB("INSERT INTO tb_auto_complete (valor,tipo,fecha_uso) values ('" + $scope.comprobante.telefonoEnvio + "',2,'" + $scope.formatDate(new Date(), "yyyy-mm-dd hh:mm:ss") + "');", [], null);
										}
								};

								dbSql.makeInDB("SELECT * FROM tb_auto_complete WHERE  tipo = 2 AND valor ='" + $scope.comprobante.telefonoEnvio + "';", [], queryPhoneSuccess);

						}
				}

				var obj = {
						'tipoEnvio': tipoServicio,
						'modulo': 'Ventas VM',
						'fechaEnvio': $scope.formatDate(new Date(), "yyyy-mm-dd hh:mm:ss"),
						'status': 1,
						'info': JSON.stringify($scope.dataEnvioComprovante),
						'claveFormato': claveFormato,
						'referencia': referencia,
						'idTienda': String(idTienda),
						'movilId': infoService.idUsuarioOrigen,
				};
				console.log("Objeto Envio:", obj);
				var newKeyTicket = firebase.database().ref("envioMensajeria").push().key;
				firebase.database().ref("envioMensajeria/" + newKeyTicket).set(obj);        
				$scope.limpiarEnvioServicios();
				$scope.comprobante.telefonoEnvio = "";
				$scope.comprobante.correoEnvio = "";
		}

    $scope.AddSaleFirebase = function(objProducts,ventaNueva){
        var ref = firebase.database().ref();
        var date = new Date();
        var fecha = date.getFullYear() + "-" + twoDigitNumber(date.getMonth() + 1) + "-" + twoDigitNumber(date.getDate()) + " " + twoDigitNumber(date.getHours()) + ":" + twoDigitNumber(date.getMinutes()) + ":" + twoDigitNumber(date.getSeconds()) + "." + date.getMilliseconds();

        let type_transaccion = 4;

        var nombre = objProducts.nombre;
        var venta_id = objProducts.idVenta;
        var prod_id = objProducts.idProd;
        var ganancia = objProducts.gananciaNeta;

        var nombreFabricante = "Telepeajes";
        var nombreSubcategoria = objProducts.nombre;
        var monto_tran2 = objProducts.total;
        var transaccion = {};
        transaccion.tipo = 1;
        transaccion.tipoTransaccion = type_transaccion;
        transaccion.tipoPago = parseInt(ventaNueva.tipoPago);
        transaccion.idVenta = venta_id;
        transaccion.fecha = fecha;
        transaccion.IdCajero = -1;
        transaccion.IdCajeroFb = ventaNueva.idCajero;
        infoService.IdCajeroFb = ventaNueva.idCajero;
        transaccion.idUsuarioOrigen = infoService.idUsuarioOrigen;
        transaccion.idProd = prod_id;
        transaccion.descripcion = nombre;
        transaccion.subCat = nombreSubcategoria;
        transaccion.fab = nombreFabricante;
        transaccion.monto = monto_tran2;
        transaccion.ganancia = parseFloat(ganancia);
        transaccion.estado = 0;

        //console.log("transaccionObject", transaccion);

        var file = transaccion;
        if ($rootScope.networkStatusConnection) {
            //console.log("file", file);
            ref.child("Tiendas/" + idTienda + '/transaccion/').push(file);
            //console.log("successTransaction", file);
        } else {
            var tranSync = {
                type: "transaccion",
                timestamp: transaccion.fecha,
                object: JSON.stringify(transaccion)
            };

            var functionSuccess = function() {
                //console.log("sin connexion", transaccion);
                //console.log("tranSync", tranSync);
            }
            dbSql.insertRow("SyncEntryMoney", tranSync, functionSuccess);
        }
    }

		/** AUTOCOMPLETE */
		$scope.getEmailFromDb = function(searchText) {
				$scope.emailsFromDB = [];
				console.log("AUTOCOMPLETE EMAIL", "ENTRO");
				if (dbSql != null) {

						var queryEmailSuccess = function(tx, rs) {

								for (var index = 0; index < rs.rows.length; index++) {

										$scope.emailsFromDB.push(rs.rows.item(index));

								}
								$scope.$apply();
								console.log("AUTOCOMPLETE EMAIL", $scope.emailsFromDB);
						};

						dbSql.makeInDB("SELECT valor FROM tb_auto_complete WHERE tipo = 1 AND valor LIKE '" + searchText + "%' ORDER BY id DESC LIMIT 5;", [], queryEmailSuccess);

				} else {
						console.log("AUTOCOMPLETE EMAIL", "getEmailsFromDb|dbSql null");
				}
		};

		$scope.buscarEmailFromNav = function(servicio = false) {
				var subSearch = "";
				if (servicio)
						subSearch = $scope.comprobanteServicio.correoEnvio;
				else
						subSearch = document.getElementById('correoEnvio').value;
				if (subSearch != null || subSearch != "") {
						$scope.getEmailFromDb(subSearch);
				} else {
						$scope.emailsFromDB = [];
				}
		}

		$scope.selectedEmail = function(email, servicio = false) {
				var subSearch = "";
				if (servicio)
						$scope.comprobanteServicio.correoEnvio = email;
				else
						$scope.comprobante.correoEnvio = email;
				$scope.emailsFromDB = [];
		}

		$scope.getPhoneFromDb = function(searchText) {
				$scope.phonesFromDB = [];
				console.log("AUTOCOMPLETE PHONE", "ENTRO");
				if (dbSql != null) {

						var queryPhoneSuccess = function(tx, rs) {

								for (var index = 0; index < rs.rows.length; index++) {

										$scope.phonesFromDB.push(rs.rows.item(index));

								}
								$scope.$apply();
								console.log("AUTOCOMPLETE PHONE", $scope.phonesFromDB);
						};

						dbSql.makeInDB("SELECT valor FROM tb_auto_complete WHERE tipo = 2 AND valor LIKE '" + searchText + "%' ORDER BY valor DESC LIMIT 5;", [], queryPhoneSuccess);

				} else {
						console.log("AUTOCOMPLETE Phone", "getPhonesFromDb|dbSql null");
				}
		};


		$scope.buscarPhoneFromNav = function(servicio = false) {
				var subSearch = "";
				if (servicio)
						subSearch = $scope.comprobanteServicio.telefonoEnvio;
				else
						subSearch = $scope.comprobante.telefonoEnvio;
				if (subSearch != null && subSearch != "") {
						$scope.getPhoneFromDb(subSearch);
				}
		}

		$scope.selectedPhone = function(phone, servicio = false) {
				if (servicio)
						$scope.comprobanteServicio.telefonoEnvio = phone;
				else
						$scope.comprobante.telefonoEnvio = phone;
				$scope.phonesFromDB = [];
		}

		//Método que formatea un objeto date, recibe el formato y el date, regresa un string
		$scope.formatDate = function(date, format) {
		    var fechaFormateada = "No se encontró formato";
		    var anio = date.getFullYear();
		    var mes = date.getMonth() + 1;
		    if (mes < 10) {
		        mes = "0" + mes;
		    }
		    var dia = date.getDate();
		    if (dia < 10) {
		        dia = "0" + dia;
		    }
		    var hora = date.getHours();
		    if (hora < 10) {
		        hora = "0" + hora;
		    }
		    var minutos = date.getMinutes();
		    if (minutos < 10) {
		        minutos = "0" + minutos;
		    }
		    var segundos = date.getSeconds();
		    if (segundos < 10) {
		        segundos = "0" + segundos;
		    }

		    //Agregar cualquier formato
		    switch (format) {
		        case "yyyy/mm/dd":
		            {
		                fechaFormateada = anio + "/" + mes + "/" + dia;
		                break;
		            }
		        case "yyyy-mm-dd":
		            {
		                fechaFormateada = anio + "-" + mes + "-" + dia;
		                break;
		            }
		        case "yyyy-mm-dd hh:mm:ss":
		            {
		                fechaFormateada = anio + "-" + mes + "-" + dia + " " + hora + ":" + minutos + ":" + segundos;
		                break;
		            }
		    }

		    return fechaFormateada;
		};
		//Funciones comprobante FIN

    /**
    * Ayuda Telepeaje
    **/
     $scope.helpTelepeaje = function(helpObjTelepeaje) {
         // modal-helpTelepeaje
         $rootScope.blockBackkeyDown = true;
         $rootScope.blockBackkeyDownAccion = 13;

         if(helpObjTelepeaje.SKU == 'S3PURBMXN'){
           $scope.helpDescTelepeaje = "Escanea el código de barras o captura los 9 dígitos del tag para realizar la recarga.";
           $scope.helpImgTelepeaje = "img/telepeaje/pase.svg";
         }else if(helpObjTelepeaje.SKU == 'S3SITAGMXN'){
           $scope.helpDescTelepeaje = "Escanea el código de barras o captura el código para realizar la recarga a tu tag.";
           $scope.helpImgTelepeaje = "img/telepeaje/sitag.svg";
         }else if(helpObjTelepeaje.SKU.includes('S3TAG')){
           $scope.helpDescTelepeaje = "Escanea el código de barras o captura el código para realizar la recarga a tu tag.";
           $scope.helpImgTelepeaje = "img/telepeaje/televia.svg";
         }

         $('#modal-helpTelepeaje').modal('show').on('hidden.bs.modal', function() {
           $rootScope.blockBackkeyDownAccion = 8;
         });
     };

     $scope.helpTelepeajeClose = function() {
        $('#modal-helpTelepeaje').modal('hide');
      }

    angular.element(document).ready(function() {
      $scope.getTelepeajes();
    });

}]);
