app.controller('recargaTA_controller', ['$scope', '$location', '$rootScope', '$recursosVM','$modalVM','$Validate','configAnalytics', 'DatecsPrinter','$printService',function($scope, $location, $rootScope, $recursosVM,$modalVM,$Validate,configAnalytics,DatecsPrinter,$printService) {

  $rootScope.direccion = $location.path();

  $rootScope.backHeader=function(){
       window.location = "#home";
  }

  //Funciones Tab 1
  $scope.getTabClass = function(tabNum) {
    return tabClasses[tabNum];
  };

  $scope.getTabPaneClass = function(tabNum) {
    return "tab-pane " + tabClasses[tabNum];
  }

  $scope.showCalendar = function(){
     $("#modal-calendar-trans").modal('show');
  }

  $scope.setActiveTab = function(tabNum) {
    if ((tabNum > 1) && !$rootScope.networkStatusConnection) {
      $("#sinNetWorkRetos").modal("show");
      return;
    }
    $scope.initTabs();
    if (tabNum == 2) {
      $scope.getToday();
      $scope.searchTransactionsToday();
    }
    if(tabNum == 3)
    {
        $scope.initGraphics();
    }

    tabClasses[tabNum] = "active";
  };

  $scope.initTabs = function() {
    tabClasses = ["", "", ""];
  }

  $scope.getTabTecelClass = function (tabNum) {
    return tabTelcelClasses[tabNum];
  };

  $scope.setTabTelcelClass = function (tabNum) {
    $scope.initTabsTelcel();
    tabTelcelClasses[tabNum] = "active";
    $scope.tabTelcel = tabNum;
    $scope.cantidadRecargaTA = null;
  };

  $scope.initTabsTelcel = function() {
    tabTelcelClasses = ["","",""];
  }

  $scope.goRecarga = function(comp)
  {
    $scope.viewMosaicoTA = false;
    $scope.viewFormTA = true;
    $scope.companiaTA = comp.carrier.toLowerCase();
    $scope.objCompanyTA = comp;
    $scope.recargaTA = {};
    $scope.recargaTA.typeBolsa = 0;
    $scope.objCompanyTA.price = [];
    $scope.dataRecargaTA = {};
    $scope.viewContentEnvio = true;
    $scope.viewEnvioCorreo = true;
    $scope.viewEnvioTelefono = false;
    $scope.comprobante = {};
    $scope.comprobante.correoEnvio = "";
    $scope.comprobante.telefonoEnvio = "";
    $scope.dataTicketTPV = {};
    $scope.cantidadRecargaTA = null;

    if($scope.companiaTA === 'telcel')
    {
      $scope.viewFormTelcel = true;
      $scope.setTabTelcelClass(1);
    }
  }

  $scope.goMosaicoTA = function(comp)
  {
    $scope.viewMosaicoTA = true;
    $scope.viewFormTA = false;
    $scope.companiaTA = "";
    $scope.viewFormTelcel = false;
    $scope.initTabsTelcel();
    $scope.tabTelcel = "";
    $scope.objCompanyTA = {};
    $scope.dataRecargaTA = {};
    $scope.recargaTA = {};
  }

  $scope.showCatalogPrice = function() {
    if (dbSql != null) {
        var arrayData = [$scope.objCompanyTA.id];
        $scope.objCompanyTA.price = [];
        var functionSuccess = function(tx, rs) {
            //console.log(rs);
            for (var i = 0; i < rs.rows.length; i++) {
                $scope.objCompanyTA.price.push(rs.rows.item(i));
            }
            if($scope.companiaTA === "telcel" )
            {
              if($scope.tabTelcel == 1)
                $("#modal-telcel-airtime").modal("show");
              if($scope.tabTelcel == 2)
                $("#modal-telcel-datos").modal("show");
              if($scope.tabTelcel == 3)
                $("#modal-telcel-planes").modal("show");
            }
            else {
              $("#modal-ta-generico").modal("show");
            }
            if (!$scope.$$phase) $scope.$apply(); // try{$scope.$apply();}catch(err){}
        };

        dbSql.makeInDB('SELECT mon.*, car.carrier,car.tipoDeTransaccion  FROM tb_montos_ta_banca mon INNER JOIN tb_carries car ON mon.id_carrier = car.id WHERE id_carrier = ?', arrayData, functionSuccess);
    }
  }

  $scope.getDataTelcel = function() {
      $scope.catalogDatasTelcel = [];

      if (dbSql != null) {
          var arrayColumns = ["*"];
          var condition = "idTipoPlan = ?"; //AND age < ?
          var arrayData = [2];

          var functionSuccess = function(tx, rs) {
              for (var i = 0; i < rs.rows.length; i++) {
                  $scope.catalogDatasTelcel.push(rs.rows.item(i))
              }
              // swiperTA.progress;
              if (!$scope.$$phase) $scope.$apply(); // try{$scope.$apply();}catch(err){}
          };

          dbSql.selectRows("TelcelPlans", arrayColumns, condition, arrayData, functionSuccess);

      }
  }

  $scope.getPlansTelcel = function() {
      $scope.catalogPlansTelcel = [];

      if (dbSql != null) {
          var arrayColumns = ["*"];
          var condition = "idTipoPlan = ? or idTipoPlan = ?"; //AND age < ?
          var arrayData = [1, 3];

          var functionSuccess = function(tx, rs) {
              for (var i = 0; i < rs.rows.length; i++) {
                  $scope.catalogPlansTelcel.push(rs.rows.item(i))
              }
              // swiperTA.progress;
              if (!$scope.$$phase) $scope.$apply(); // try{$scope.$apply();}catch(err){}
          };

          dbSql.selectRows("TelcelPlans", arrayColumns, condition, arrayData, functionSuccess);

      }
  }

  $scope.agregarRecargaVenta = function(recarga) {
    $scope.cantidadRecargaTA =recarga.monto_TA;
    //PluginPuertosTPV.showInLed(recarga.monto_TA);
    $scope.isRecargaTA = true;
    $scope.dataRecargaTA = {
        id: "999" + recarga.id_carrier + "1" + recarga.carrier + "" + recarga.monto_TA,
        precioVenta: parseFloat(recarga.monto_TA),
        precioCompra: parseFloat(recarga.monto_TA),
        nombre: recarga.carrier + " $" + recarga.monto_TA,
        codigoBarras: "999" + recarga.id_carrier + "1" /*1 Es ID de Recarga*/ + ("000" + parseInt(recarga.monto_TA)).slice(-4),
        numProdExistencia: 1,
        profit: 0,
        isAgranel: false,
        carrier: recarga.carrier,
        type: recarga.tipoDeTransaccion,
        retos:"0",
        idReto:"",
        path: "",
        carrierSale: true,
        statusCarrier: "pending"
    };

    $scope.venta = [];
    $scope.venta.push($scope.dataRecargaTA);
    $rootScope.carrierRetos.forEach(function(carrierReto)
    {
     if(carrierReto.carrier == $scope.dataRecargaTA.carrier){
        $scope.dataRecargaTA.retos = "1";
        $scope.dataRecargaTA.idReto =carrierReto.idReto;
     }
    });
    //console.log("dataRecargaTA",$scope.dataRecargaTA);
    $("#modal-ta-generico").modal("hide");
    $("#modal-telcel-airtime").modal("hide");
  };

  $scope.agregarPlanesTelcelVenta = function(obj) {
      let event = "";
      if ($scope.tabTelcel == 3) {
          event = 'Plan';
      } else if ($scope.tabTelcel == 2) {
          event = 'Datos';
      }
      $scope.cantidadRecargaTA =obj.Monto;
      //PluginPuertosTPV.showInLed(obj.Monto);
      $scope.isRecargaTA = false;
      $scope.dataRecargaTA = {
          id: "999" + obj.SKU + "" + obj.Monto,
          precioVenta: parseFloat(obj.Monto),
          precioCompra: obj.Monto,
          nombre: obj.Descripcion + " $" + obj.Monto,
          codigoBarras: "999" + obj.SKU, //"999"+recarga.id_carrier+"1"/*1 Es ID de Recarga*/+("000" + parseInt(recarga.monto_TA)).slice (-4),
          numProdExistencia: 1,
          profit: 0,
          isAgranel: false,
          carrier: 'telcel',
          path: "",
          carrierSale: true,
          event: event,
          statusCarrier: "pending"
      };
      $scope.venta = [];
      $scope.venta.push($scope.dataRecargaTA);
      //console.log("dataRecargaTA",$scope.dataRecargaTA);
      $("#modal-telcel-planes").modal("hide");
      $("#modal-telcel-datos").modal("hide");
  };

  $scope.validaRecarga = function()
  {
    if(!$scope.recargaTA.phoneTA)
    {
      $scope.messageShow(" <strong>¡Ups!</strong> Ingrese un número de celular.");
      return false;
    }

    if(!$scope.recargaTA.phoneConfirmTA)
    {
      $scope.messageShow(" <strong>¡Ups!</strong> Confirme el número de celular.");
      return false;
    }

    if(!$scope.cantidadRecargaTA)
    {
      $scope.messageShow(" <strong>¡Ups!</strong> Ingresa una cantidad.");
      return false;
    }

    if(!$Validate.isNumber($scope.recargaTA.phoneTA,false,true))
    {
      $scope.messageShow(" <strong>¡Ups!</strong> Ingrese un número de celular valido.");
      return false;
    }

    if($scope.recargaTA.phoneConfirmTA.length != 10)
    {
      $scope.messageShow(" <strong>¡Ups!</strong> El número de celular debe ser de 10 dígitos.");
      return false;
    }

    if($scope.recargaTA.phoneTA != $scope.recargaTA.phoneConfirmTA)
    {
      $scope.messageShow(" <strong>¡Ups!</strong> Porfavor ingrese correctamente la confirmación del número.");
      return false;
    }

    return true;
  }

  $scope.generaRecarga = function()
  {
    document.activeElement.blur();
    $scope.loadingTA();
    if($scope.validaRecarga())
    {
      var failFunction = function(msg) {
          if (msg)
              $scope.messageShow(msg);
          $scope.finishedTA();
      };
      var functionParam = function(param) {
          var typePayment = "1";
          var date = new Date();
          $scope.idVenta = date.getTime();

          var cont = "";
          if ($scope.isRecargaTA) {
              cont = 	{
                "transaccion": {
                  "infoTransaccion": {
                    "type":$scope.dataRecargaTA.type,
                    "idTipoPago":typePayment,
                    "idTransSwitch": generateIdTransaction(infoService.idUsuarioOrigen)
                  },
                  "aliasUsuarioOrigen": infoService.alias,
                  "idUsuarioOrigen": infoService.idUsuarioOrigen,
              		"carrier": $scope.dataRecargaTA.carrier,
              		"numeroTel": parseInt($scope.recargaTA.phoneTA),
              		"subTotal": parseFloat($scope.dataRecargaTA.precioVenta),
              		"total": parseFloat($scope.dataRecargaTA.precioVenta),
              		"bolsaTA": parseInt($scope.recargaTA.typeBolsa),
              		"ventaId": $scope.idVenta,
                  "comision": "0.00",
                  "idCajero":0,
                  "idShopper":0,
                  "lealtadId":0
                }
              }
          } else {
              //console.log("Generar XML de Planes y datos Telcel");
              cont = 	{
                "transaccion": {
                  "infoTransaccion": {
                    "type":"PTE",
                    "idTipoPago":typePayment,
                    "idTransSwitch": generateIdTransaction(infoService.idUsuarioOrigen)
                  },
                  "aliasUsuarioOrigen": infoService.alias,
                  "idUsuarioOrigen": infoService.idUsuarioOrigen,
              		"numeroTel": parseInt($scope.recargaTA.phoneTA),
              		"subTotal": parseFloat($scope.dataRecargaTA.precioVenta),
              		"total": parseFloat($scope.dataRecargaTA.precioVenta),
              		"bolsaTA": parseInt($scope.recargaTA.typeBolsa),
              		"ventaId": $scope.idVenta,
                  "idServicio":$scope.dataRecargaTA.codigoBarras,
                  "comision": "0.00",
                  "carrier": "Telcel",
                  "idCajero":0,
                  "idShopper":0,
                  "lealtadId":0
                }
              }
          }
          //console.log("cont",cont);
          var infoObject = {};
          infoObject.param = param;
          infoObject.checksum = checksum;
          infoObject.failFunction = failFunction;
          infoObject.bolsaTA = parseInt($scope.recargaTA.typeBolsa);

          var cantidadIntentos = 12;
          var intento = 0;
          var requestTA = null;

          var fSuccess = function(contEncripter, info) {

              if(requestTA == null){
                  requestTA = {
                      "request":{
                          "param" : info.param,
                          "cont" : contEncripter
                      }
                  };
              }

              if(intento<cantidadIntentos){
                  intento++;
                  var tiempoEspera = 10000;//10 Segundos
                  if(intento > 1){
                      tiempoEspera = 10000;//10 Segundos
                      console.log("Espera para enviar reintento " + tiempoEspera + "milis");
                  }else{
                      tiempoEspera = 0;
                  }

                  var successTransactionTA = function(respService) {
                      var x2js = new X2JS();
                      var objService = respService;
                      //console.log("objService",objService, infoService.key);
                      if (objService.response.error && objService.response.error != "false") {
                          if(objService.response.idError === "-3"){//Transaccion en proceso
                              fSuccess(contEncripter, info);
                          }else{
                              alert("¡Error " + objService.response.idError + "! " + objService.response.msg);
                              $scope.finishedTA();
                              if (!$scope.$$phase) $scope.$apply();
                          }
                      } else {
                          /* Desencriptar */
                          var fSuccessD = function(respMsgDese, infoD) {

                              //console.log("respXml",respXml);
                              var registroResp = JSON.parse(respMsgDese);
                              if (registroResp.approved) {
                                  if($rootScope.isTPV){
                                      $scope.fillTicketTiempoAire(registroResp);
                                  }else if(printer.available){
                                      $scope.ticketTiempoAireBluetooth(registroResp);
                                  }else if($rootScope.isTPVSmartPOS){
                                    $scope.ticketTiempoAireSmartPOS(registroResp, angular.copy($scope.dataRecargaTA));
                                  }

                                  if ($scope.dataRecargaTA.stockProcessing) {
                                      $scope.dataRecargaTA.stockProcessing++;
                                  } else {
                                      $scope.dataRecargaTA.stockProcessing = 1;
                                  }
                                  if ($scope.dataRecargaTA.numProdExistencia == $scope.dataRecargaTA.stockProcessing) {
                                      $scope.dataRecargaTA.statusCarrier = "finished";
                                  } else {
                                      $scope.dataRecargaTA.statusCarrier = "pending";
                                  }

                                  infoService.saldoBE = parseFloat(registroResp.saldoBolsa);
                                  infoService.saldoCO = parseFloat(registroResp.saldoBolsaTA);
                                  $rootScope.saldoBE = infoService.saldoBE;
                                  $rootScope.saldoCO = infoService.saldoCO;

                                  var datasTest = {
                                      "saldoBE": parseFloat(registroResp.saldoBolsa),
                                      "saldoCO": parseFloat(registroResp.saldoBolsaTA)
                                  };
                                  dbSql.updateRows("tb_usuarioVM", datasTest, [], [], null);

                                  $rootScope.blockBackkeyDown = false;                                  

                                  $scope.finishedTA();
                                  let fechaRecarga = registroResp.fecha.split("-");
                                  let horaRecarga = registroResp.hora.split(":");
                                  alert("Acción satisfactoria:\n  " + $scope.dataRecargaTA.nombre + "\n " + $scope.recargaTA.phoneTA + "\n"+
                                      "Autorizacion:" + registroResp.autCod + "\n"+
                                      "Folio: " + registroResp.folio + "\n" +
                                      "Fecha: " + $recursosVM.formatDatetoString(new Date(fechaRecarga[2],fechaRecarga[1],fechaRecarga[0]),"dd-mm-yyyy") + "\n" +
                                      "Hora: " + $recursosVM.formatDatetoString(new Date(fechaRecarga[2],fechaRecarga[1],fechaRecarga[0],horaRecarga[0],horaRecarga[1],horaRecarga[2]),"hh:mm:ss") + "\n" +
                                      "Total: " + registroResp.total + "\n" +
                                      "Saldo Bolsa: " + registroResp.saldoBolsa + "\n" +
                                      "Saldo Bolsa T.A.: " + registroResp.saldoBolsaTA);
                                  $scope.loadingTA();

                                  $scope.dataRecargaTA.nombre=$scope.dataRecargaTA.nombre+" "+$scope.recargaTA.phoneTA;
                                  if (!$scope.$$phase) $scope.$apply();
                                      $scope.ProcesoInternoVenta();
                              } else {
                                  $scope.messageShow("¡Error! No se pudo generar la acción del numero: " + $scope.recargaTA.phoneTA + " intentelo nuevamente.");
                                  $scope.finishedTA();
                              }
                              }; //Fin fSuccessD
                          var infoObjectD = {};
                          infoObjectD.bolsaTA = info.bolsaTA;
                          desencriptarThread(objService.response.msg, fSuccessD, info.failFunction, infoObjectD, objService.response.checksum, infoService.key);

                      } //fin else error
                  };
                  //Hace Pausa
                  setTimeout(function () {
                      servicioPOSTRecargaTA(JSON.stringify(requestTA), successTransactionTA, fSuccess,"Recarga TA",150*1000);
                  }, tiempoEspera);
              }else{
                  $scope.messageShow('<strong>¡Error!</strong> Verifique su conexión a internet e intente nuevamente.');
                  $scope.finishedTA();
              }
          } // fSuccess
          encriptarThread(JSON.stringify(cont), fSuccess, failFunction, infoObject, checksum, infoService.key);
      }; //FIn function param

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
      encriptarThread(JSON.stringify(param),functionParam, failFunction,null,null,passphrase);
    }else {
      $scope.finishedTA();
    }
  }

  $scope.loadingTA = function() {
      $("#inactivar_modalTA").removeClass("hide");
      $scope.disabledTA = true;
  };

  $scope.finishedTA = function() {
      $("#inactivar_modalTA").addClass("hide");
      $scope.disabledTA = false;
  };

  $scope.fillTicketTiempoAire = function(dataResponseTA) {
      $printService.imprimirTicketTPVTiempoAire(dataResponseTA, $scope.dataRecargaTA, $scope.recargaTA.phoneTA,idTienda,$rootScope.nombreMacario).then(
        function (res) {
            console.log("Ticket: " + res);
      }, function (err) {
          console.error(err);
      }).catch(function (error) {
          console.error("No fue posible conectar la impresora: " + error);
      });
  }

  $scope.ticketTiempoAireBluetooth = function(dataResponseTA) {
      $printService.imprimirTicketBluetoothTiempoAire(dataResponseTA, $scope.dataRecargaTA, $scope.recargaTA.phoneTA,idTienda,$rootScope.nombreMacario).then(
        function (res) {
            console.log("Ticket: " + res);
        }, function (err) {
            console.error(err);
        }).catch(function (error) {
            console.error("No fue posible conectar la impresora: " + error);
        });
  }
  
  $scope.ticketTiempoAireSmartPOS = function(dataResponseTA, dataRecargaTA) {
    $rootScope.modal_printingTPV();
    $printService.imprimirTicketSmartPOSTiempoAire(dataResponseTA, dataRecargaTA, $scope.recargaTA,idTienda,$rootScope.nombreMacario).then(
      function (res) {
          $rootScope.closeModal_printingTPV();
          console.log("Ticket: " + res);
      }, function (err) {
          $rootScope.closeModal_printingTPV(err);
          console.error(err);
      }).catch(function (error) {
          console.error("No fue posible conectar la impresora: " + error);
          $rootScope.closeModal_printingTPV(error);
      });
  }

  $scope.imprimirTicketTPV = function() {
      $('#modal-imprimir').modal('hide');
      var arregloParaImprimir = [];
      var fechaHora = $scope.ventaImprimir.fecha.split(" ");
      var hora = fechaHora[1].split(".")[0];
      arregloParaImprimir.push("\n\n");
      arregloParaImprimir.push("Align_Center");
      arregloParaImprimir.push($rootScope.nombreMacario + "\n\n");
      arregloParaImprimir.push("Align_Left");
      arregloParaImprimir.push("Venta: " + $scope.ventaImprimir.id + "\n");
      arregloParaImprimir.push("Align_Left");
      arregloParaImprimir.push(fechaHora[0] + "              " + hora + "\n\n");
      arregloParaImprimir.push("Align_Left");
      arregloParaImprimir.push("Cant.    Uni.   Pre.Uni. Importe\n");
      arregloParaImprimir.push("Align_Left");
      var subtotalTicket = 0;

      arregloParaImprimir.push($scope.objProducts.nombre.substring(0, 30) + "\n");
      arregloParaImprimir.push("   1     " +
          "PZA" + "    " +
          parseFloat($scope.objProducts.PrecioVenta).toFixed(2) + "    " +
          parseFloat($scope.objProducts.PrecioVenta).toFixed(2) + "\n");

      var usuarioTicket = (infoService.usuarioCajero) ? infoService.usuarioCajero : "Administrador";
      arregloParaImprimir.push("Align_Right");
      arregloParaImprimir.push("==============\n");
      arregloParaImprimir.push("Subtotal: $" + $scope.objProducts.PrecioVenta.toFixed(2) + "\n");
      arregloParaImprimir.push("Total: $" + $scope.objProducts.PrecioVenta.toFixed(2) + "\n");
      arregloParaImprimir.push("Efectivo: $" + $scope.objProducts.PrecioVenta.toFixed(2) + "\n");
      arregloParaImprimir.push("Cambio: $0\n\n\n");
      arregloParaImprimir.push("Align_Center");
      arregloParaImprimir.push("Atendido por: " + usuarioTicket + "\n");
      arregloParaImprimir.push("Tipo de Pago: Efectivo\n");
      arregloParaImprimir.push("Gracias por su compra\n");
      //PluginPuertosTPV.imprimir(arregloParaImprimir);
      $scope.ventaParaImprimir = {};
      $scope.ticketVenta = {};
  };

  $scope.generaComprobanteCompra = function() {
      var fechaHora = $scope.ventaImprimir.fecha.split(" ");
      var hora = fechaHora[1].split(".")[0];
      var subtotalIVA = 0;
      var listaProducto = [];
      //console.log("Datos Producto Ticket", $scope.ventaParaImprimir);
      var productoTicket = {
          "id_prod": (-1),
          "importe": $scope.dataRecargaTA.precioVenta,
          "unidad": "PZA",
          "precioUnitario": $scope.dataRecargaTA.precioVenta.toFixed(2),
          "cantidad": $scope.dataRecargaTA.numProdExistencia,
          "descripcion": $scope.dataRecargaTA.nombre
      }
      listaProducto.push(productoTicket);
      var totalDescuento = 0;
      var subTotalFin = $scope.dataRecargaTA.precioVenta;
      $scope.dataTicketTPV.subtotal = parseFloat(subTotalFin);
      subTotalFin = subTotalFin - totalDescuento;
      var subtotal = subTotalFin / 1.16;
      subtotal = parseFloat(subtotal.toFixed(2));
      var iva = subTotalFin - subtotal;
      var usuarioTicket = (infoService.usuarioCajero) ? infoService.usuarioCajero : "Administrador";
      // listaDescuentos = [];
      clienteVenta = "";
      esFiado = "none";
      var dataTicket = {
          "tienda": $scope.nombreMacario,
          "folioVenta": $scope.ventaImprimir.id,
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
          "esFiado": esFiado,
          "cliente": ""
      };
      //console.log("DataTicket", dataTicket);
      $scope.dataEnvioComprovante = dataTicket;
  }

  $scope.ProcesoInternoVenta = function() {
    let date = new Date();
    let fecha = date.getFullYear() + "-" + twoDigitNumber(date.getMonth() + 1) + "-" + twoDigitNumber(date.getDate()) + " " + twoDigitNumber(date.getHours()) + ":" + twoDigitNumber(date.getMinutes()) + ":" + twoDigitNumber(date.getSeconds()) + "." + (String(date.getMilliseconds())).substring(0, 2);
    $scope.fechaVenta = (new Date(fecha)).getTime();
    $scope.objProducts = {
        idProd								: $scope.dataRecargaTA.id,
        cantidad							: 0, //cantidad de producto a granel vendido (ejemplo 2 pieces de medio kilo = bulltotal de 1 kilo)
        PrecioVenta						: $scope.dataRecargaTA.precioVenta, // price
        PrecioCompra					: $scope.dataRecargaTA.precioCompra, //inventarioDoc.buyPrice
        gananciaNeta					: 0,
        descuento							: 0,
        subtotal							: $scope.dataRecargaTA.precioVenta,
        total									: $scope.dataRecargaTA.precioVenta,
        idSalidaGranel				: 0,
        productoExistencia		: 0,
        rotacion							: 0,
        totalComisionTarjeta	: 0, // Verificar para que se usa, enviar solo cuando aplique
        idOferta							: 0,
        idOdp									: 0,
        numOfertas						: 0,
        reembolsoTotal				: 0,
        numeroReembolso				: 0,
        fraudeId							: 0,
        isFavorito						: false,
        idPaquete							: 0,
        codigoBarras					: $scope.dataRecargaTA.codigoBarras,
        nombre								: $scope.dataRecargaTA.nombre, // product (Agregar a APP D00)
        piezas								: $scope.dataRecargaTA.numProdExistencia,
        descripcion						: $scope.dataRecargaTA.nombre,
        nombreSubcategoria		: "-1",
        nombreFabricante			: "-1",
        typeTransaccion				: "-1",
        isAgranel							: null,
        descriptionGranel			: null,
        compradoGranel				: null,
        numProdExistencia			: null
    };

    $scope.ventaNueva = {
        "id": $scope.idVenta,
        "idCajero": -1,
        "total": $scope.dataRecargaTA.precioVenta,
        "tipoPago": "1",
        "fecha": fecha,
        "upload": false, //si se subio al servidor
        "numIntentos": 0,
        "cambio": 0,
        "pago": $scope.dataRecargaTA.precioVenta,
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

    $scope.ventaImprimir = angular.copy($scope.ventaNueva);

    $scope.GuardarVenta();
  }

  $scope.GuardarVenta = function()
  {
    var fSuccess = function(tx, rs) {
        $scope.objProducts.idVenta = String(parseInt($scope.ventaNueva.id));
        var funcSucc = function() {
            //Crear la entrada de dinero
            let date = new Date();
            let fecha = date.getFullYear() + "-" + twoDigitNumber(date.getMonth() + 1) + "-" + twoDigitNumber(date.getDate()) + " " + twoDigitNumber(date.getHours()) + ":" + twoDigitNumber(date.getMinutes()) + ":" + twoDigitNumber(date.getSeconds()) + "." + date.getMilliseconds();

            var entradaDinero = {
                "id": date.getFullYear() + twoDigitNumber(date.getMonth() + 1) + twoDigitNumber(date.getDate()) + twoDigitNumber(date.getHours()) + twoDigitNumber(date.getMinutes()) + twoDigitNumber(date.getSeconds()),
                "idCorte": "", // insertar el id de corte actual
                "idVenta": $scope.ventaNueva.id,
                "fecha": fecha,
                "idCajero": 0, //insertar id de cajero que realizo la venta
                "tipo": TIPO_VENTA,
                "descripcion": "",
                "cantidad": $scope.ventaNueva.total
            };

            $scope.sendTPVSale();

            $scope.AddSaleFirebase();

            if (!$scope.$$phase) $scope.$apply();

            //PluginPuertosTPV.showInLed("0");
            $scope.ventaParaImprimir = angular.copy($scope.venta);

            if ($rootScope.isTPV) {
                //PluginPuertosTPV.abrirCajon();
                $('#modal-imprimir').modal('show');
            }
            $scope.finishedTA();
            if ($rootScope.networkStatusConnection) {
              $scope.generaComprobanteCompra();
              $scope.changeEnvioTelefono();
              $scope.comprobante.telefonoEnvio = $scope.recargaTA.phoneTA;
              $('#modal-comprobante').modal('show');
            }
            //
            $scope.reenvioComprobante($scope.ventaNueva.id + "-" + $scope.fechaVenta);

            $scope.goMosaicoTA();

          if ($rootScope.networkStatusConnection) {

            /*TAG de   primer venta */
            addTagUrbanAirShip("firstSale");
            var day = new Date().getDate();
            var month = (new Date().getMonth()+1);
            var calcToday = new Date().getFullYear()+"-"+(month<=9 ? '0' + month:month )+"-"+(day<=9 ? '0' + day:day );
            var countSalesDay = firebase.database().ref("growth/"+idTienda+"/sales/"+calcToday);
            countSalesDay.transaction(function(sale) {
                if(typeof sale == undefined){
                  return 1;
                }else{
                  return sale+1;
                }
             });

            var countSales = firebase.database().ref("Tiendas/"+idTienda+"/growth/contadores/sales");
              countSales.transaction(function(sale) {
                  if(typeof sale == undefined){
                    eventUrbanAirShip("sales",1);
                    return 1;
                  }else{
                    eventUrbanAirShip("sales",sale+1);
                    return sale+1;
                  }
               });
              addTagUrbanAirShip("firstSaleTA");
              var countTADay = firebase.database().ref("growth/"+idTienda+"/TA/"+calcToday);
              countTADay.transaction(function(ta) {
                  if(typeof ta == undefined){
                    return 1;
                  }else{
                    return ta+1;
                  }
               });
              var countTA = firebase.database().ref("Tiendas/"+idTienda+"/growth/contadores/TA");
                countTA.transaction(function(ta) {
                    if(typeof ta == undefined){
                      eventUrbanAirShip("tiempoAire",1);
                      return 1;
                    }else{
                      eventUrbanAirShip("tiempoAire",ta+1);
                      return ta+1;
                    }
                 });
          }
            /*userSaleInactive*/
        }

        var objectsProductsTwo = {};
        //console.log("producto proceso 1", $scope.objProducts);
        objectsProductsTwo = angular.copy($scope.objProducts);
        //console.log("Antes del Delete: ", $scope.objProducts);
        objectsProductsTwo.cantidad = $scope.objProducts.piezas;
        delete objectsProductsTwo.codigoBarras;
        delete objectsProductsTwo.piezas;
        delete objectsProductsTwo.descripcion;
        delete objectsProductsTwo.numProdExistencia;
        delete objectsProductsTwo.isFavorito;
        delete objectsProductsTwo.nombreFabricante;
        delete objectsProductsTwo.nombreSubcategoria;
        delete objectsProductsTwo.typeTransaccion;
        delete objectsProductsTwo.isAgranel;
        delete objectsProductsTwo.descriptionGranel;
        delete objectsProductsTwo.compradoGranel;
        //console.log("Despues del Delete: ", objectsProductsTwo);
        if (isNaN(objectsProductsTwo.PrecioCompra)) {
            objectsProductsTwo.PrecioCompra = 0;
        }
        //console.log("tb_salidas_detalle_ventas_vm", objectsProductsTwo);

        dbSql.insertRow("tb_salidas_detalle_ventas_vm", objectsProductsTwo, funcSucc);
    };
    dbSql.insertRow("tb_salidas_ventas_vm", $scope.ventaNueva, fSuccess);
  }

  $scope.sendTPVSale = function() {
    let objVenta = {};
    objVenta.id = $scope.ventaNueva.id;
    objVenta.fecha_hora = $scope.ventaNueva.fecha;
    objVenta.cajero = $scope.ventaNueva.idCajero;
    objVenta.total = 0;
    objVenta.intento = 0;
    objVenta.tipoPago = $scope.ventaNueva.tipoPago;
    objVenta.comision = $scope.ventaNueva.comision;
    objVenta.generoEdad_id = 0;
    objVenta.idTransaccion = $scope.ventaNueva.idTransaccion;
    objVenta.producto = [];

    //Guardar Venta para sincronizar
    var objSinc = {
        type: "venta",
        timestamp: objVenta.fecha_hora,
        object: JSON.stringify(objVenta)
    };
      //console.log("ObjectSincronice",JSON.stringify(objSinc),objSinc);

      var functionSuccess = function() {
          $scope.sendSaleProcess(); //Enviar la sincro
      }
      dbSql.insertRow("Synchronization", objSinc, functionSuccess);
  };

  $scope.AddSaleFirebase = function()
  {
    var ref = firebase.database().ref();
    var date = new Date();
    var fecha = date.getFullYear() + "-" + twoDigitNumber(date.getMonth() + 1) + "-" + twoDigitNumber(date.getDate()) + " " + twoDigitNumber(date.getHours()) + ":" + twoDigitNumber(date.getMinutes()) + ":" + twoDigitNumber(date.getSeconds()) + "." + date.getMilliseconds();

    let type_transaccion = 5;

    var nombre = $scope.objProducts.nombre;
    var venta_id = $scope.objProducts.idVenta;
    var Prod_id = $scope.objProducts.idProd;
    var ganancia = $scope.objProducts.gananciaNeta;


    var nombreFabricante = $scope.objProducts.nombreFabricante;
    var nombreSubcategoria = $scope.objProducts.nombreSubcategoria;
    var monto_tran2 = $scope.objProducts.total;
    var transaccion = {};
    transaccion.tipo = 1;
    transaccion.tipoTransaccion = type_transaccion;
    transaccion.tipoPago = parseInt($scope.ventaNueva.tipoPago);
    transaccion.idVenta = venta_id;
    transaccion.fecha = fecha;
    transaccion.IdCajero = -1;
    transaccion.IdCajeroFb = $scope.ventaNueva.idCajero;
    infoService.IdCajeroFb = $scope.ventaNueva.idCajero;
    transaccion.idUsuarioOrigen = infoService.idUsuarioOrigen;
    transaccion.idProd = Prod_id;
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
        var uploadTask = ref.child("Tiendas/" + idTienda + '/transaccion/').push(file);
        //console.log("successTransaction", file);
        monto_tran = "";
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

  $scope.enviarComprobanteCompra = function() {
      if (!$scope.viewContentEnvio) return;
      var tipoServicio = 0;
      var referencia = "";
      var claveFormato = "";
      if ($scope.viewEnvioCorreo) {
          tipoServicio = 1;
          referencia = $scope.comprobante.correoEnvio;;
          claveFormato = 'TicketEPP';

          //GUARDA CORREO NUEVO EN TABLA AUTOCOMPLETE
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
      //VALIDAR CUAL ES EL TIPO DE ENVIO, 1 PARA CORREO Y 2 PARA SMS. cambiar numero por descripcion.           
      $scope.limpiarEnvioServicios();
      $scope.comprobante.telefonoEnvio = "";
      $scope.comprobante.correoEnvio = "";
      //$scope.exitoShow("En un momento enviaremos un comprobante de pago");
  }

  $scope.limpiarEnvioServicios = function() {
      $scope.viewContentEnvio = true;
      $scope.viewEnvioCorreo = true;
      $scope.viewEnvioTelefono = false;
  }

  $scope.limpiarReenvioComprobante = function() {
      $scope.arrayComprobanteServicio = [];
      $scope.dataEnvioQpay = null;
      $scope.arrayReenvio = [];
      //validacion para no limpiar scope que afecta en impresion de tickets
      if (!$rootScope.isTPV) {
          $scope.ticketVenta = {};
      }
  }

  $scope.validarDatosComprobante = function() {
      var validaEnvio = true;
      if ($scope.viewContentEnvio) {

          if ($scope.viewEnvioCorreo && $scope.comprobante.correoEnvio == "") {
              console.log("entro correo vacio");
              validaEnvio = false;
          }
          if ($scope.viewEnvioCorreo && !$rootScope.validateEmail($scope.comprobante.correoEnvio)) {
              console.log("entro valida correo");
              validaEnvio = false;
          }
          if ($scope.viewEnvioTelefono && String($scope.comprobante.telefonoEnvio) == "") {
              console.log("entro telefono vacio");
              validaEnvio = false;
          }
          if ($scope.viewEnvioTelefono && $rootScope.numberValidate($scope.comprobante.telefonoEnvio, true, true)) {
              console.log("entro validador numero");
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
  };

/**
* implementacion para enviar evento fabric.
*/
$scope.closeModalComprobante = function()
{
    $('#modal-comprobante').modal('hide');
};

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
            //console.log("AUTOCOMPLETE EMAIL", $scope.emailsFromDB);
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
            //console.log("AUTOCOMPLETE PHONE", $scope.phonesFromDB);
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
//Funcion para guardar reenvio de comprobante en FB
//1-QPay
//2-Pago Servicio
//3-Comprobante Ticket
$scope.reenvioComprobante = function(idReenvio) {
    $scope.arrayReenvio = [];
    $scope.dataTicketTPV.total = $scope.objProducts.total;
    $scope.dataTicketTPV.efectivo = $scope.objProducts.total;
    $scope.dataTicketTPV.cambio = 0;
    $scope.dataTicketTPV.clienteFiado = "";
    dataTPV = angular.copy($scope.dataTicketTPV);
    $scope.ofertas = [];
    var data = {};

    if (typeof $scope.arrayComprobanteServicio != "undefined" && $scope.arrayComprobanteServicio.length > 0) {
        $.each($scope.arrayComprobanteServicio, function(index, value) {
            data = {
                tipo: 2,
                data: JSON.stringify(value),
                fecha: $scope.formatDate(new Date(), "yyyy-mm-dd hh:mm:ss"),
                movilId: infoService.idUsuarioOrigen
            }
            $scope.arrayReenvio.push(data);
        });

    }

    if (typeof $scope.dataEnvioComprovante != "undefined" && $scope.dataEnvioComprovante != null) {
        data = {
            tipo: 3,
            data: JSON.stringify($scope.dataEnvioComprovante),
            fecha: $scope.formatDate(new Date(), "yyyy-mm-dd hh:mm:ss"),
            movilId: infoService.idUsuarioOrigen,
            ofertas: JSON.stringify($scope.ofertas),
            dataTPV: JSON.stringify($scope.dataTicketTPV)
        }
        $scope.arrayReenvio.push(data);
    }
            if(!$scope.$$phase) $scope.$apply();
    var enviadoReenvio = false;

    if ($rootScope.networkStatusConnection) {
        firebase.database().ref("Tiendas/" + idTienda + "/reenvioComprobante/" + idReenvio).set($scope.arrayReenvio);
        enviadoReenvio = true;
    }
    //console.log("reenvio comprobante", $scope.arrayReenvio);

    $.each($scope.arrayReenvio, function(index, value) {
        var dataReenvio = {
            idVenta: idReenvio,
            data: value.data,
            fecha: value.fecha,
            movilId: value.movilId,
            enviado: enviadoReenvio,
            tipo: value.tipo,
            dataTPV: value.dataTPV
        }
        //console.log("data reenvio comprobante", dataReenvio);
        var functionSuccess = function() {
            console.log("reenvio comprobante exitoso");
        }
        dbSql.insertRow("tb_reenvio_comprobante", dataReenvio, functionSuccess);
    });
    $scope.limpiarReenvioComprobante();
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
    var milisegundos;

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


  //Funciones Tab 2
  $scope.today = "";
  $scope.type = 'range';
  $scope.selectedDates = [new Date().setHours(0, 0, 0, 0)];
  $scope.options = {};
  $scope.options.startingDay = 1;
  $scope.options.minDate = new Date();
  $scope.options.customClass = function(data) {
    if (_this.selectedDates.indexOf(data.date.setHours(0, 0, 0, 0)) > -1) {
      return 'selected';
    }
    return '';
  }
  $scope.changePlus = function(){
    $( ".img-toggle").unbind( "click" );
      $(".img-toggle").click(function() {
        console.log("hara un cambio");
        var t = $(this);
        var imgSrc = t.attr('src');
        if (imgSrc == "img/"+$rootScope.proyect+"/ta/plus_button.svg") {
            t.attr('src','img/'+$rootScope.proyect+'/ta/menos_btn.svg');
        }else{
          setTimeout(function(){
            t.attr('src','img/'+$rootScope.proyect+'/ta/plus_button.svg');
          }, 400);
        }
      });

  }
  $scope.searchTransactionsToday = function() {
    var TransaccionEst = {};
    var Transaccion = {};
    var InfoTransaccion = {};
    InfoTransaccion.name = "trans_tiempo_aire";
    InfoTransaccion.idTransSwitch = generateIdTransaction(infoService.idUsuarioOrigen);
    TransaccionEst.InfoTransaccion = InfoTransaccion;
    var inicial = new Date();
    var final = new Date();

    TransaccionEst.fecha_inicial = $scope.getFormatDate(inicial);
    TransaccionEst.fecha_final = $scope.getFormatDate(final);
    Transaccion.Transaccion = TransaccionEst;
    var request = {};
    request['@xmlns'] = "http://xml.netbeans.org/schema/genericEntranceSchema";
    encriptarThread(JSON.stringify(Transaccion), function(result) {
      request.cont = result;
      encriptarThread(JSON.stringify($scope.doParam()), function(resultParam) {
        request.param = resultParam;
        //console.log(JSON.stringify(request));
        var sendRequest = {};
        sendRequest.request = request;
        servicioPOSTMovil(JSON.stringify(sendRequest), function(objService) {
          if (objService.response.error && objService.response.error != "false") {
            failFunction("¡Error " + objService.response.idError + "! " + objService.response.msg);
          } else {
            var transactions = JSON.parse(objService.response.msg);
            if (transactions.Transaccion.length > 0) {
              transactions.Transaccion.forEach(function(item) {
                item.fecha = new Date(item.fecha);
              });
              $scope.transactionsComplete = transactions.Transaccion;
              $scope.transactions = $scope.transactionsComplete;
              $scope.$apply();
              $scope.getToday();

            }else{
              $scope.transactions = [];
              $scope.getToday();
            }
          }
        }, failFunction, "Consulta transacciones");
      }, failFunction, null, "", keytransactionMovile);
    }, failFunction, null, "", infoService.key);


  }


  $scope.searchTransactions = function() {
    var TransaccionEst = {};
    var Transaccion = {};
    var InfoTransaccion = {};
    InfoTransaccion.name = "trans_tiempo_aire";
    InfoTransaccion.idTransSwitch = generateIdTransaction(infoService.idUsuarioOrigen);
    TransaccionEst.InfoTransaccion = InfoTransaccion;
    $scope.selectedDates.sort();
    var inicial = new Date($scope.selectedDates[0]);
    var lastDate = $scope.selectedDates.length - 1;
    var final = new Date($scope.selectedDates[lastDate]);

    var d = new Date();
    var n = d.getTime();
  if (n <= inicial ||  final  >= n) {
      failFunction("¡Error, la fechas no pueden ser mayores al dia de hoy!" );
  }else{
    TransaccionEst.fecha_inicial = $scope.getFormatDate(inicial);
    TransaccionEst.fecha_final = $scope.getFormatDate(final);
    Transaccion.Transaccion = TransaccionEst;
    if (TransaccionEst.fecha_inicial == TransaccionEst.fecha_final) {
      $scope.today = TransaccionEst.fecha_inicial;
    } else {
      $scope.today = TransaccionEst.fecha_inicial + " a " + TransaccionEst.fecha_final;
    }
    //console.log("trans ", JSON.stringify(Transaccion));
    var request = {};
    request['@xmlns'] = "http://xml.netbeans.org/schema/genericEntranceSchema";

    encriptarThread(JSON.stringify(Transaccion), function(result) {
      request.cont = result;
      encriptarThread(JSON.stringify($scope.doParam()), function(resultParam) {
        request.param = resultParam;
        //console.log(JSON.stringify(request));
        var sendRequest = {};
        sendRequest.request = request;
        servicioPOSTMovil(JSON.stringify(sendRequest), function(objService) {
          if (objService.response.error && objService.response.error != "false") {
            failFunction("¡Error " + objService.response.idError + "! " + objService.response.msg);
          } else {
            var transactions = JSON.parse(objService.response.msg);
            if (transactions.Transaccion.length > 0) {
              transactions.Transaccion.forEach(function(item) {
                item.fecha = new Date(item.fecha);
              });
              $scope.transactionsComplete = transactions.Transaccion;
              $scope.transactions = $scope.transactionsComplete;
              $scope.$apply();
              $("#modal-calendar-trans")
                .modal('hide');

            }else{
              $scope.transactions = [];
              $scope.$apply();

              $("#modal-calendar-trans")
                .modal('hide');
              }
          }
        }, failFunction, "Consulta transacciones");
      }, failFunction, null, "", keytransactionMovile);
    }, failFunction, null, "", infoService.key);
  }

  }

  var failFunction = function(msg) {
    $scope.messageShow(msg);
  };

$scope.searchText ="";

$scope.grantToggle = function(){
  $( "#filter-container" ).toggle();
}
  $scope.carrierFilter = function(carrier) {
    document.getElementById('carrier-filter')
      .innerHTML = carrier;
    $( "#filter-container" ).toggle();
    $scope.newArray = [];
    $scope.transactionsComplete.forEach(function(item) {
      if (item.carrier == carrier) {
        $scope.newArray.push(item);
      } else if (carrier == "TODAS") {
        $scope.newArray.push(item);
      }
    });
    $scope.transactions = [];
    $scope.transactions = $scope.newArray;
    $scope.$apply();
  }
  $scope.getFormatDate = function(date) {
    var month = "";
    var day = "";
    if ((date.getMonth() + 1) < 10) {
      month = "0" + (date.getMonth() + 1);
    } else {
      month = (date.getMonth() + 1);
    }

    if (date.getDate() < 10) {
      day = "0" + date.getDate();
    } else {
      day = date.getDate();
    }
    var newDate = date.getFullYear() + "-" + month + "-" + day
    return newDate;
  }


  $scope.doParam = function() {
    var param = {};

    param.IdUsuario = idTienda;
    param.IdUsuarioOrigen = parseInt(infoService.idUsuarioOrigen);
    param.IdDisp = infoService.macAddress;
    param.IdTransaction = generateIdTransaction(infoService.idUsuarioOrigen);
    param.IdApp = infoService.idAppMovil;
    param.AppVersion = infoService.versionApp;
    param.IdOperacion = 2;
    param.VersionBD = String(versionComisiones);
    param.MacAddress = infoService.macAddress;
    param.Cifrado = false;


    return param;
  }

  $scope.getToday = function() {
    var today = new Date();
    var dd = today.getDate();
    var yyyy = today.getFullYear();
    if (dd < 10) {
      dd = '0' + dd
    }
    var monthArray = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

    var montNumber = new Date().getMonth();
    var monthString = monthArray[montNumber];
    today = dd + ' de ' + monthString + ' ' + yyyy;
    $scope.today = today;
  }




  //Funciones Tab 3


  //Funcion inicial
  $scope.inicializaRecargaTA = function() {
    $scope.getToday();
    $scope.setActiveTab(1);
    $scope.getPlansTelcel();
    $scope.getDataTelcel();
    $scope.viewMosaicoTA = true;
    $scope.viewFormTelcel = false;
    $scope.viewFormTA = false;
  }


  angular.element(document)
    .ready(function() {
      $scope.inicializaRecargaTA();
    });


    //Funciones de Desempeño, no le muevan nada perros! etsan viendo que con trabajo jala
    $scope.rango='';
    $scope.infoStats={};
    $scope.configGraficas={"recargas":{},"ventas":{}};
    var configJSON = {
         type: 'line',
         data: {
             labels: [],
             datasets: [{
                 label:"",
                 data: [],
                 borderColor : "rgba(43, 94, 175,.4)",
             backgroundColor : "rgba(43, 94, 175,.4)",
             pointBorderColor : "rgba(43, 94, 175,1)",
       pointBackgroundColor : "rgba(43, 94, 175,1)"
             }]
         },
         options: {
           legend:{
             display:false
           },
           title:{
             position:"bottom"
           },
           defaultFontSize: 10,
             responsive: true,

             tooltips: {
                 mode: 'label',
                 callbacks: {
                 }
             },
             hover: {
                 mode: 'dataset'
             },
             scales:{
               xAxes:[
                 {
                   gridLines:{
                     linwWidth:0//Oculta grid
                   },
                   ticks:{
                     maxRotation:0,
                     minRotation:0,
                     padding:5,
                     fontSize:10
                   }
                 }
               ],
               yAxes:[
                 {
                   ticks:{
                     beginAtZero:true,
                     padding:5,
                     fontSize:10
                   }
                 }
               ]
             }
         }
     };

     $scope.showCalendarStats = function() {
       $("#modal-calendar-stats").modal('show');
     };

    $scope.initGraphics = function(){
       setTimeout(function(){
         $.each($scope.configGraficas,function(key,value){
           $scope.configGraficas[key]=angular.copy(configJSON);
           window[key] = new Chart(document.getElementById("grafica-"+key), $scope.configGraficas[key]);
         });
       $scope.getStats("D");
       },500);
    };

    $scope.getStats = function(rango){

        var failFunction = function(msg){
          if(msg)
          $scope.messageShow(msg);
           $('#modalLoading').modal('hide');
        };

        var functionSuccess = function(infoStats){
          $scope.infoStats = infoStats;
          if (!$scope.$$phase) $scope.$apply();
          $('#modalLoading').modal('hide');
          $scope.graficarMiNegocio("recargas",$scope.infoStats.recargas);
          $scope.graficarMiNegocio("ventas",$scope.infoStats.ventas);
        };

        var successTransaction = function(objService){
           if(objService.error && objService.error != "false"){
              failFunction("¡Error "+objService.idError+"! "+objService.msg);
           } else {
              functionSuccess(objService.info);
           }
        };

        $('#modalLoading').modal('show');
        $(".download_text").html("Actualizando informacion");

    if(rango==="R"){
      $scope.selectedDates.sort();
      var inicial = new Date($scope.selectedDates[0]);
      var lastDate = $scope.selectedDates.length - 1;
      var final = new Date($scope.selectedDates[lastDate]);
      var n = new Date().getTime();
      if (n <= inicial ||  final  >= n) {
        failFunction("¡Error, la fechas no pueden ser mayores al dia de hoy!" );
        return;
      }
      $scope.selectedDates = [new Date().setHours(0,0,0,0)];
      $("#modal-calendar-stats").modal('hide');
    }

      $scope.rango=rango;
      if (!$scope.$$phase) $scope.$apply();

      var requestStats = {
                         "idTienda":parseInt(idTienda),
                         "rango": rango,
                         "fechaInicial": (rango === "R") ? $recursosVM.formatDatetoString(inicial,"yyyy-mm-dd",true):"",
                         "fechaFinal": (rango === "R") ? $recursosVM.formatDatetoString(final,"yyyy-mm-dd",true):""
             };
         servicioPOSTGetStats(JSON.stringify(requestStats),successTransaction,failFunction,"Get Stats");
    };

    $scope.graficarMiNegocio=function(clase,puntos){
  		var labels=[];
  		var data=[];
      var puntoAnterior = 0;
      var puntoActual = 0;

  		if(puntos.length>1){
  			$("#grafica-"+clase).show();
  			$("#vacio-"+clase).hide();
  		}else{
  			$("#grafica-"+clase).hide();
  			$("#vacio-"+clase).show();
  		}


        $.each(puntos,function(index,value){
    			labels.push(this.param);
    			data.push(this.valor);
          if(index === 0)
            puntoAnterior = this.valor;
            puntoActual = this.valor;

    		});
        if(puntoActual < puntoAnterior){
            $("#imagen-"+clase).prop("src","img/"+$rootScope.proyect+"/ta/bajar.svg");
        }else{
            $("#imagen-"+clase).prop("src","img/"+$rootScope.proyect+"/ta/subir.svg");
        }

  		$scope.configGraficas[clase].data.labels=labels;
  		$scope.configGraficas[clase].data.datasets[0].data=data;
      if (!$scope.$$phase) $scope.$apply();
  		window[clase].update();
  	};

}]);
