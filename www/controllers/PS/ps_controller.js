app.controller('ps_controller', function($scope, $location, $rootScope, $log, $timeout,$modalVM,$recursosVM, $parse,$Validate,configAnalytics,$printService,$scanCB){
    $rootScope.direccion = $location.path();
    $rootScope.direccionTab = $location.path();
    $rootScope.viewSidebar = true;
    $scope.storeImages = cordova.file.dataDirectory;
    $scope.viewContentEnvio = true;
    $scope.viewEnvioCorreo = true;
    $scope.viewEnvioTelefono = false;
    $scope.comprobanteServicio = {};
    $scope.comprobanteServicio.telefonoEnvio = "";
    $scope.comprobanteServicio.correoEnvio = "";
    $rootScope.psFlag = 1;
    $rootScope.typeBolsa = 0;
  
    //onBackPressed
    $rootScope.backHeader=function(){
      window.location = "#home";
    }
  
    angular.element(document).ready(function () {
      $rootScope.showVideoTutorial("Pago de servicios");
      $scope.objectServicePaymentSelected = {};
      $scope.processedObjectPaymentService = {};
  
      $scope.showMosaicoPS = true;
      $scope.showPrimeraPantallaPS = false;
      $scope.showSegundaPantallaPS = false;
  
      $scope.ventaIdPS;
      $rootScope.selectPS;
      $scope.prodPaymentService;
      $scope.dataTicketTPV = {};
      $scope.arrayComprobanteServicio = [];
  //    $scope.dataEnvio = {};
  //    $scope.dataEnvio.data = [];
      $scope.ofertas = {};
  
      /*
      * Control de regreso
      */
      $rootScope.backTobackDinamic = function(){
        if($scope.showMosaicoPS)
        $location.path("/home");
        else
        $scope.cancelPS();
      }
  
      /*
      *Cancelar pago de servicio
      */
      $scope.cancelPS = function(){
        document.activeElement.blur();
        $scope.prodPaymentService = {};
        $rootScope.htmlCodeService = "";
        $rootScope.blockBackkeyDown = false;
        $scope.showMosaicoPS = true;
        $scope.showPrimeraPantallaPS = false;
        $scope.showSegundaPantallaPS = false;
        $rootScope.typeBolsa = 0;
      }
  
      $rootScope.$on("cancelPSBlock", function() {
        $scope.cancelPS();
      });
  
      /*
      * PRIMERA PANTALLA
      */
      $scope.primeraPantalla = function(objService, notFundImages) {
        $rootScope.blockBackkeyDownAccion = 0;
        $scope.showMosaicoPS = false;
        $scope.showPrimeraPantallaPS = true;
        $scope.showSegundaPantallaPS = false;
        $rootScope.selectPS = {};
        //$scope.objectServicePaymentSelected = {};
        $rootScope.htmlCodeService = "";
  
        if (!$rootScope.$$phase)
          $rootScope.$apply();
  
  //      $scope.objectServicePaymentSelected.objectService = angular.copy(objService);
        $rootScope.selectPS = angular.copy(objService);
  
        if (!notFundImages)
  //        $scope.objectServicePaymentSelected.objectService.notFundImages = "true";
          $rootScope.selectPS.notFundImages = "true";
      }
  
      /**
      * SEGUNDA PANTALLA
      **/
      $scope.segundaPantalla = function() {
        $rootScope.blockBackkeyDown = true;
        document.activeElement.blur();
        $rootScope.selectPS.saldoPS = "";
        $rootScope.selectPS.folioPS = "";
        if($rootScope.selectPS.consulta != "false"){
          //Rutina de consulta de saldo
          var prod = $rootScope.selectPS;
          $scope.generateConsultaPS(prod);
        } else {
          //Pintar segunda pantalla
          $scope.showPrimeraPantallaPS = false;
          $scope.showSegundaPantallaPS = true;
        }
  
      };
  
      /*
      * Consumir el servicio de Pago de servicios
      */
      $scope.procesaPago = function() {
        console.log('psController Referencia ' + $rootScope.selectPS.Referencia);
        console.log('psController DigitoVerificador ' + $rootScope.selectPS.DigitoVerificador);
        console.log('psController Monto ' + $rootScope.selectPS.Monto);
        console.log('psController comision ' + $rootScope.selectPS.comision);
  
        var prod = $rootScope.selectPS;
        $scope.generatePaymentPS(prod);
      }
  
      /*
      * Consulta de Saldo Pago de servicios
      */
      $scope.generateConsultaPS = function(prod) {
        $("#inactivar_modalTA").removeClass("hide");
  
        if (!$rootScope.$$phase)
          $rootScope.$apply();
  
        var failFunction = function(msg, time) {
          if (msg){
            $scope.messageShow(msg, time);
          }
          $("#inactivar_modalTA").addClass("hide");
          $rootScope.blockBackkeyDown = false;
          $scope.showPrimeraPantallaPS = true;
          $scope.showSegundaPantallaPS = false;
        };
  
        if (prod.Referencia != '' && prod.Referencia) {
         $scope.ventaIdPS = new Date().getTime();
  
           var functionParam = function(param) {
             var cont = {
               transaccion: {
                 infoTransaccion: {
                   name: prod.nombre,
                   type: prod.type,
                   idTipoPago: 1,
                   idTransSwitch: generateIdTransaction(infoService.idUsuarioOrigen)
                 },
                 idUsuarioOrigen: infoService.idUsuarioOrigen,
                 aliasUsuarioOrigen: infoService.alias,
                 referencia1: prod.Referencia,
                 referencia2: "",
                 idServicio: prod.sku,
                 subTotal: "0",
                 comision: "0",
                 total: "0",
                 ventaId: $scope.ventaIdPS,
                 idShopper: 0,
                 lealtadId: 0,
                 consulta: true,
                 bolsaTA: parseInt($rootScope.typeBolsa)
               }
             };
  
             console.log('consultaPS cont ' + JSON.stringify(cont));
  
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
                       var tiempoEspera = 10000;//10 Segundos
                       if(intento > 1){
                           tiempoEspera = 10000;//10 Segundos
                           console.log("Espera para enviar reintento " + tiempoEspera + "milis");
                       }else{
                           tiempoEspera = 0;
                       }
  
                       var successTransactionTelepeajes = function(objService) {
  
                           if (objService.response.error && objService.response.error != "false") {
  
                               if(objService.response.idError === "-3"){//Transaccion en proceso
                                   fSuccess(ContEncripter);
                               } else {
                                   failFunction("¡Error " + objService.response.idError + "! " + objService.response.msg, 5500);
                               }
  
                           } else {
                               var fSuccessD = function(registroResp) {
                                 console.log(registroResp);
                                 var objResp = JSON.parse(registroResp);
                                   $rootScope.selectPS.saldoPS = objResp.saldoPS;
                                   $rootScope.selectPS.folioPS = objResp.idTransaccion;
  
                                   if(objResp.comision!== null && objResp.comision!== ""){
                                     $rootScope.selectPS.comision = objResp.comision;
                                   }
  
                                   $("#inactivar_modalTA").addClass("hide");
                                   $scope.showPrimeraPantallaPS = false;
                                   $scope.showSegundaPantallaPS = true;
                                   console.log('Saldo PS ' + $rootScope.selectPS.saldoPS + ' Folio PS ' + $rootScope.selectPS.folioPS + ' comision Proveedor ' + $rootScope.selectPS.comision);
                                   if (!$scope.$$phase) $scope.$apply();
                               }
                               desencriptarThread(objService.response.msg, fSuccessD, failFunction, null, null, infoService.key);
                           }
                       }
                       setTimeout(function () {
                           servicioPOSTRecargaPS(JSON.stringify(requestTelepeajes), successTransactionTelepeajes, fSuccess,150*1000);
                       }, tiempoEspera);
  
                   } else {
                       failFunction("<strong>¡Ups!</strong> Verifique la información.", 5500);
                   }
               }
               encriptarThread(JSON.stringify(cont), fSuccess, failFunction, null, "", infoService.key);
           };
  
           getNewParamServiceThreadLamda(failFunction, functionParam, passphrase);
  
       } else {
           failFunction("<strong>¡Ups!</strong> Verifique la información.", 5500);
       }
      }
  
      /*
      * Consumo de Pago de servicios
      */
      $scope.generatePaymentPS = function(prod) {
        $("#inactivar_modalTA").removeClass("hide");
  
        if (!$rootScope.$$phase)
          $rootScope.$apply();
  
        var failFunction = function(msg, time) {
          if (msg){
            $scope.messageShow(msg, time);
          }
          $("#inactivar_modalTA").addClass("hide");
          $rootScope.blockBackkeyDown = false;
          $scope.showPrimeraPantallaPS = false;
          $scope.showSegundaPantallaPS = true;
        };
  
        if (prod.Referencia != '' && prod.Referencia) {
          $scope.ventaIdPS = new Date().getTime();
          //var objectService = prod.paymentService;
          $rootScope.selectPS.Total = parseFloat(prod.Monto) + parseFloat(prod.comision);
  
          var functionParam = function(param) {
  
            var cont = {
              transaccion: {
                infoTransaccion: {
                  name: prod.nombre,
                  type: prod.type,
                  idTipoPago: 1,
                  idTransSwitch: generateIdTransaction(infoService.idUsuarioOrigen)
                },
                idUsuarioOrigen: infoService.idUsuarioOrigen,
                aliasUsuarioOrigen: infoService.alias,
                referencia1: prod.Referencia,
                referencia2: prod.DigitoVerificador,
                idServicio: prod.sku,
                subTotal: prod.Monto,
                comision: prod.comision,
                total: parseFloat(prod.Monto) + parseFloat(prod.comision),
                ventaId: $scope.ventaIdPS,
                idShopper: 0,
                lealtadId: 0,
                consulta: false,
                idTransaccion: $rootScope.selectPS.folioPS,
                bolsaTA: parseInt($rootScope.typeBolsa)
              }
            };
  
            console.log('generatePaymentPS cont ' + JSON.stringify(cont));
  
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
                var tiempoEspera = 10000;//10 Segundos
                if(intento > 1){
                  tiempoEspera = 10000;//10 Segundos
                  console.log("Espera para enviar reintento " + tiempoEspera + "milis");
                }else{
                  tiempoEspera = 0;
                }
                var successTransactionTelepeajes = function(objService) {
                  if (objService.response.error && objService.response.error != "false") {
                    if(objService.response.idError === "-3"){//Transaccion en proceso
                      fSuccess(ContEncripter);
                    } else {
                      failFunction("¡Error " + objService.response.idError + "! " + objService.response.msg, 5500);
                    }
                  } else {
                    var fSuccessD = function(registroResp) {
                      console.log(registroResp);
                      var transaccion = JSON.parse(registroResp);
                      $rootScope.selectPS.transaccion = transaccion;

                      $scope.responsePagoServicios = {
                        tienda:idTienda,
                        servicio: $rootScope.selectPS.nombre,
                        idServicio: $rootScope.selectPS.sku,
                        referencia: $rootScope.selectPS.Referencia,
                        folio: transaccion.folio,
                        fecha: transaccion.fecha,
                        hora: transaccion.hora,
                        total: transaccion.total,
                        codAut: transaccion.autCod,
                        autorizacionPS: transaccion.autorizacionPS,
                        mensaje: transaccion.mensaje,
                        idTransaccion: transaccion.idTransaccion
                      };
  
                      $("#inactivar_modalTA").addClass("hide");
  
                      if(transaccion.saldoBolsa){
                        infoService.saldoBE = parseFloat(transaccion.saldoBolsa);
                        $rootScope.saldoBE = infoService.saldoBE;
                        var datasTest = {
                          "saldoBE": parseFloat(transaccion.saldoBolsa)
                        };
                        if(transaccion.saldoBolsaTA){
                          infoService.saldoCO = parseFloat(transaccion.saldoBolsaTA);
                          $rootScope.saldoCO = infoService.saldoCO;
                          datasTest.saldoCO = parseFloat(transaccion.saldoBolsaTA);
                        }
  
                        dbSql.updateRows("tb_usuarioVM", datasTest, [], [], null);
                      }
  
                      $scope.prodPaymentService = $rootScope.selectPS;
                      $scope.ProcesoInternoVenta();
                      var prod = {
                        nombre: $rootScope.selectPS.nombre,
                        paymentService: {
                          Referencia:$rootScope.selectPS.Referencia,
                          comision:$rootScope.selectPS.comision
                        }
                      };
                      $scope.fillTicketPagoServicio(transaccion, prod);
                    }
                    desencriptarThread(objService.response.msg, fSuccessD, failFunction, null, null, infoService.key);
                  }
                }
                setTimeout(function () {
                  servicioPOSTRecargaPS(JSON.stringify(requestTelepeajes), successTransactionTelepeajes, fSuccess,150*1000);
                }, tiempoEspera);
              } else {
                failFunction("<strong>¡Ups!</strong> Verifique la información.", 5500);
              }
            }
            encriptarThread(JSON.stringify(cont), fSuccess, failFunction, null, "", infoService.key);
          }
          getNewParamServiceThreadLamda(failFunction, functionParam, passphrase);
        } else {
          failFunction("<strong>¡Ups!</strong> Verifique la información.", 5500);
        }
      }
      $scope.fillTicketPagoServicio = function(transactionData, serviceData) {
        if ($rootScope.isTPVSmartPOS) {
          console.log(transactionData, serviceData,$scope.dataEnvio);
            $rootScope.modal_printingTPV();
            $printService.imprimirTicketSmartPOSPS(transactionData, serviceData, angular.copy($scope.dataEnvio)).then(
                function (res) {
                    console.log("Ticket: " + res);
                    $rootScope.closeModal_printingTPV();
            }, function (err) {
                console.error(err);
                $rootScope.closeModal_printingTPV(err);
            }).catch(function (error) {
                console.error("No fue posible conectar la impresora: " + error);
                $rootScope.closeModal_printingTPV(error);
            });
        }
    }
  
    $scope.getHeightFormulario =function() {
      var height = $(window).height();
      var heightSaldos = ($('.headerSaldos').height()*100)/height;
      $scope.heightFormulario = (54+9-heightSaldos)+"vh";
      if (!$scope.$$phase) $scope.$apply();
    }
  
    $scope.getHeightFormularioMosaico =function() {
      $scope.heightFormularioMosaico = "57vh";
      setTimeout(function(){
        var height = $(window).height();
        var heightSaldos = ($('.headerSaldos').height()*100)/height;
        $scope.heightFormularioMosaico = (60+21-heightSaldos)+"vh";
        if (!$scope.$$phase) $scope.$apply();
      },1000);
    }
  
    /*
    * Proceso para guardar en BDs y enviar a Firebase
    */
    $scope.ProcesoInternoVenta = function() {
      $("#inactivar_modalTA").removeClass("hide");
      let date = new Date();
      let fecha = date.getFullYear() + "-" + twoDigitNumber(date.getMonth() + 1) + "-" + twoDigitNumber(date.getDate()) + " " + twoDigitNumber(date.getHours()) + ":" + twoDigitNumber(date.getMinutes()) + ":" + twoDigitNumber(date.getSeconds()) + "." + (String(date.getMilliseconds())).substring(0, 2);
      $scope.fechaVenta = (new Date(fecha)).getTime();
  
      //DATOS PARA ENVIO DE COMPROBANTE
      $scope.dataEnvio = {};
      $scope.dataEnvio.data = [];
      $scope.dataEnvio.condicion = $scope.responsePagoServicios.mensaje;
      $scope.dataEnvio.servicio = $rootScope.selectPS.nombre;
      $scope.dataEnvio.tienda = $scope.nombreMacario;
      $scope.dataEnvio.data.push(
        {
          'nombre': "TRANSACCION",
          'valor': $scope.responsePagoServicios.idTransaccion
        },
        {
          'nombre': "REFERENCIA",
          'valor': $rootScope.selectPS.Referencia
        },
        {
          'nombre': "AUTORIZACION",
          'valor': $scope.responsePagoServicios.autorizacionPS
        },
        {
          'nombre': "MONTO",
          'valor': $rootScope.selectPS.Monto
        },
        {
          'nombre': "COMISION",
          'valor': $rootScope.selectPS.comision
        }
      );
  
      if($rootScope.selectPS.referencia2 != "false"){
        $scope.dataEnvio.data.push(
          {
            'nombre': "DV",
            'valor': $rootScope.selectPS.DigitoVerificador
          }
        );
      }
  
      $scope.dataPS = {
        id: "989" + $scope.prodPaymentService.id + "2" + date.getTime(),
        precioVenta: parseFloat($scope.prodPaymentService.Monto) + parseFloat($scope.prodPaymentService.comision),
        precioCompra: $scope.prodPaymentService.Monto,
        nombre: "Pago de servicio " + $scope.prodPaymentService.nombre + " $" + $scope.prodPaymentService.Monto,
        codigoBarras: "989" + $scope.prodPaymentService.id + "2" /*2 Es ID de Servicio*/ + ("000" + parseInt($scope.prodPaymentService.Monto)).slice(-4),
        numProdExistencia: 1,
        profit: 0,
        isAgranel: false,
        paymentService: $scope.prodPaymentService,
        path: "",
        paymentServiceSale: true,
        retos: "0",
        idReto: "",
        statusPaymentService: "finished",
        campos: ""
      };
  
      console.log(JSON.stringify($scope.dataPS));
  
      $scope.objProducts = {
        idProd								: $scope.dataPS.id,
        cantidad							: 0, //cantidad de producto a granel vendido (ejemplo 2 pieces de medio kilo = bulltotal de 1 kilo)
        PrecioVenta						: $scope.dataPS.precioVenta, // price
        PrecioCompra					: $scope.dataPS.precioCompra, //inventarioDoc.buyPrice
        gananciaNeta					: 0,
        descuento							: 0,
        subtotal							: $scope.dataPS.precioVenta,
        total									: $scope.dataPS.precioVenta,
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
        codigoBarras					: $scope.dataPS.codigoBarras,
        nombre								: $scope.dataPS.nombre, // product (Agregar a APP D00)
        piezas								: $scope.dataPS.numProdExistencia,
        descripcion						: $scope.dataPS.nombre,
        nombreSubcategoria		: "-1",
        nombreFabricante			: "-1",
        typeTransaccion				: "-1",
        isAgranel							: null,
        descriptionGranel			: null,
        compradoGranel				: null,
        numProdExistencia			: null
      };
  
      $scope.ventaNueva = {
        "id": $scope.ventaIdPS,
        "idCajero": -1,
        "total": $scope.dataPS.precioVenta,
        "tipoPago": "1",
        "fecha": fecha,
        "upload": false, //si se subio al servidor
        "numIntentos": 0,
        "cambio": 0,
        "pago": $scope.dataPS.precioVenta,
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
  
    $scope.GuardarVenta = function() {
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
  
          $("#inactivar_modalTA").addClass("hide");
          $("#modal-successPagoServicio").modal('show').on('hidden.bs.modal', function() {
            $rootScope.blockBackkeyDown = false;
          });
  
          $scope.showMosaicoPS = true;
          $scope.showPrimeraPantallaPS = false;
          $scope.showSegundaPantallaPS = false;
  
          if (!$scope.$$phase) $scope.$apply();
  
          if ($rootScope.networkStatusConnection) {
            $scope.generaComprobanteCompra();
  //          $('#modal-comprobante').modal('show');
          }
  
          $scope.reenvioComprobante($scope.ventaNueva.id + "-" + $scope.fechaVenta);
  
  //        $scope.goMosaicoTA();
  
          if ($rootScope.networkStatusConnection) {
  
            /*TAG de   primer venta */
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
                return 1;
              }else{
                return sale+1;
              }
            });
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
                return 1;
              }else{
                return ta+1;
              }
            });
          }
          /*userSaleInactive*/
        }
  
        var objectsProductsTwo = {};
        console.log("producto proceso 1", $scope.objProducts);
        objectsProductsTwo = angular.copy($scope.objProducts);
        console.log("Antes del Delete: ", $scope.objProducts);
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
        console.log("Despues del Delete: ", objectsProductsTwo);
        if (isNaN(objectsProductsTwo.PrecioCompra)) {
          objectsProductsTwo.PrecioCompra = 0;
        }
        console.log("tb_salidas_detalle_ventas_vm", objectsProductsTwo);
  
        dbSql.insertRow("tb_salidas_detalle_ventas_vm", objectsProductsTwo, funcSucc);
      };
      dbSql.insertRow("tb_salidas_ventas_vm", $scope.ventaNueva, fSuccess);
    }
  
    /*
    * SYNC
    */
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
      objVenta.noTeHagasWey = $scope.ventaNueva.noTeHagasGuey
  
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
  
    function twoDigitNumber(number){
      if(number<10){
        return "0"+number;
      }
      return ""+number;
    }
  
    /*
    * FIREBASE
    */
    $scope.AddSaleFirebase = function()  {
      var ref = firebase.database().ref();
      var date = new Date();
      var fecha = date.getFullYear() + "-" + twoDigitNumber(date.getMonth() + 1) + "-" + twoDigitNumber(date.getDate()) + " " + twoDigitNumber(date.getHours()) + ":" + twoDigitNumber(date.getMinutes()) + ":" + twoDigitNumber(date.getSeconds()) + "." + date.getMilliseconds();
  
      let type_transaccion = 4;
  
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
  
    /*
    * GENERA COMPROBANTE DE COMPRA
    */
    $scope.generaComprobanteCompra = function() {
      var fechaHora = $scope.ventaImprimir.fecha.split(" ");
      var hora = fechaHora[1].split(".")[0];
      var subtotalIVA = 0;
      var listaProducto = [];
      var productoTicket = {
        "id_prod": (-1),
        "importe": $scope.dataPS.precioVenta,
        "unidad": "PZA",
        "precioUnitario": $scope.dataPS.precioVenta.toFixed(2),
        "cantidad": $scope.dataPS.numProdExistencia,
        "descripcion": $scope.dataPS.nombre
      }
      listaProducto.push(productoTicket);
      var totalDescuento = 0;
      var subTotalFin = $scope.dataPS.precioVenta;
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
      console.log("DataTicket", dataTicket);
      $scope.dataEnvioComprovante = dataTicket;
    }
  
    //Funcion para guardar reenvio de comprobante en FB
    //1-QPay
    //2-Pago Servicio
    //3-Comprobante Ticket
    $scope.reenvioComprobante = function(idReenvio) {
      $scope.arrayReenvio = [];
      $scope.dataTicketTPV.total = $scope.ventaNueva.total;
      $scope.dataTicketTPV.efectivo = $scope.ventaNueva.total;
      $scope.dataTicketTPV.cambio = $scope.ventaNueva.cambio;
      $scope.dataTicketTPV.clienteFiado = "";
      var data = {};
      if (typeof $scope.dataEnvioQpay != "undefined" && $scope.dataEnvioQpay != null) {
        data = {
          tipo: 1,
          data: JSON.stringify($scope.dataEnvioQpay),
          fecha: $scope.formatDate(new Date(), "yyyy-mm-dd hh:mm:ss"),
          movilId: infoService.idUsuarioOrigen,
          ofertas: JSON.stringify($scope.ofertas),
          dataTPV: JSON.stringify($scope.dataTicketTPV)
        }
        $scope.arrayReenvio.push(data);
      }
  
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
      console.log("reenvio comprobante", $scope.arrayReenvio);
  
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
        console.log("data reenvio comprobante", dataReenvio);
        var functionSuccess = function() {
          console.log("reenvio comprobante exitoso");
        }
        dbSql.insertRow("tb_reenvio_comprobante", dataReenvio, functionSuccess);
      });
      $scope.limpiarReenvioComprobante();
    }
  
    /*
    * LIMPIAR OBJETOS DE ENVIO COMPRBANTE
    */
    $scope.limpiarReenvioComprobante = function() {
      $scope.arrayComprobanteServicio = [];
      $scope.dataEnvioQpay = null;
      $scope.arrayReenvio = [];
      $scope.dataTicketTPV = {};
    }
  
    /*
    * Envio de comprobante de servicio
    */
    $scope.envioComprobanteServicio = function() {
      var tipoServicio = 0;
      var referencia = "";
      var claveFormato = "";
      if ($scope.viewEnvioCorreo) {
        tipoServicio = 1;
        referencia = $scope.comprobanteServicio.correoEnvio;
        claveFormato = 'ServiciosEPP';
  
        //GUARDA CORREO NUEVO EN TABLA AUTOCOMPLETE
        if (dbSql != null) {
  
          var queryEmailSuccess = function(tx, rs) {
            if (rs.rows.length == 0) {
              dbSql.makeInDB("INSERT INTO tb_auto_complete (valor,tipo,fecha_uso) values ('" + $scope.comprobanteServicio.correoEnvio + "',1,'" + $scope.formatDate(new Date(), "yyyy-mm-dd hh:mm:ss") + "');", [], null);
            }
          };
  
          dbSql.makeInDB("SELECT * FROM tb_auto_complete WHERE tipo = 1 AND valor ='" + $scope.comprobanteServicio.correoEnvio + "';", [], queryEmailSuccess);
  
        }
      }
      if ($scope.viewEnvioTelefono) {
        tipoServicio = 2;
        referencia = String($scope.comprobanteServicio.telefonoEnvio);
        claveFormato = '47';
  
        //GUARDA TELEFONO NUEVO EN TABLA AUTOCOMPLETE
        if (dbSql != null) {
  
          var queryPhoneSuccess = function(tx, rs) {
            if (rs.rows.length == 0) {
              dbSql.makeInDB("INSERT INTO tb_auto_complete (valor,tipo,fecha_uso) values ('" + $scope.comprobanteServicio.telefonoEnvio + "',2,'" + $scope.formatDate(new Date(), "yyyy-mm-dd hh:mm:ss") + "');", [], null);
            }
          };
  
          dbSql.makeInDB("SELECT * FROM tb_auto_complete WHERE  tipo = 2 AND valor ='" + $scope.comprobanteServicio.telefonoEnvio + "';", [], queryPhoneSuccess);
        }
      }
      var obj = {
        'tipoEnvio': tipoServicio,
        'modulo': 'Pago Servicio',
        'fechaEnvio': $scope.formatDate(new Date(), "yyyy-mm-dd hh:mm:ss"),
        'status': 1,
        'info': JSON.stringify($scope.dataEnvio),
        'claveFormato': claveFormato,
        'referencia': referencia,
        'idTienda': String(idTienda),
        'movilId': infoService.idUsuarioOrigen,
      };
      console.log("Objeto Envio:", obj);
      var newKeyServicios = firebase.database().ref("envioMensajeria").push().key;
      firebase.database().ref("envioMensajeria/" + newKeyServicios).set(obj);
      $scope.comprobanteServicio.telefonoEnvio = "";
      $scope.comprobanteServicio.correoEnvio = "";
    }
  
    /*
    * Método que formatea un objeto date, recibe el formato y el date, regresa un string
    */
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
  
    /*
    * Generar comprobante de servicio
    */
    $scope.generarComprobanteServicio = function() {
      $scope.arrayComprobanteServicio.push($scope.dataEnvio);
    }
  
    /**
    * ayuda pago de servicio
    **/
    $scope.helpServicePayment = function() {
      // modal-helpPagoServicio
      $rootScope.blockBackkeyDown = true;
      $rootScope.blockBackkeyDownAccion = 13;
  
      var dataModal ={
        buttonCloseModal: true,
        blockModal:true,
        title:'¡Ayuda! Pago de Servicios',
        idContent: "helpPS",
        imageFull:$scope.storeImages+"pagoServicios_appd00/"+$rootScope.selectPS.urlAyuda,
        onEventModal:'hidden.bs.modal',
        onFunctionModal:function() {
          $rootScope.blockBackkeyDownAccion = 8;
        }
      };
  
      $modalVM.notification(dataModal);
    };
  
    $scope.helpServicePaymentClose = function() {
      $('#modal-helpPagoServicio').modal('hide');
    }
  
    /*
    * LECTURA CON SCANNER
    */
    $scope.scanCodeReferencia = function() {
        //console.log("CLICK scanCodeReferencia ...")
        cordova.plugins.diagnostic.requestCameraAuthorization(function(status) {
          $rootScope.blockBackkeyDown = true;
        
          var paramScanCode = {};
				  paramScanCode.continuousMode = false;
				  paramScanCode.isActiveScandit = false;//($scope.configuracionesGlobales && $scope.configuracionesGlobales.scandit)? true : false;
			    $scanCB.scanCode(function(resp){
				    setTimeout(function () {
					    $rootScope.blockBackkeyDown = false;
				    }, 1000);
            $rootScope.selectPS.Referencia = resp;
				    if (!$scope.$$phase) $scope.$apply();
			    },function(){
				    $scope.errorShow(" <strong>¡Ups!</strong> No fue posible leer el código de barras.");
			    }, paramScanCode);       
      }, function(error) {
        $scope.errorShow("Lo sentimos, la cámara de Android ha encontrado un problema. Intente dar permisos en Ajustes > Aplicaciones > ARCUS > Permisos.")
      });
    }
  
    /*
    * DATOS COMPROBANTE
    */
    $scope.validarDatosComprobante = function() {
      document.activeElement.blur();
        var validaEnvio = true;
        if ($scope.viewContentEnvio) {
  
            if ($scope.viewEnvioCorreo && $scope.comprobanteServicio.correoEnvio == "") {
                console.log("entro correo vacio");
                validaEnvio = false;
            }
            if ($scope.viewEnvioCorreo && !$Validate.isMail($scope.comprobanteServicio.correoEnvio)) {
                console.log("entro valida correo");
                validaEnvio = false;
            }
            if ($scope.viewEnvioTelefono && String($scope.comprobanteServicio.telefonoEnvio) == "") {
                console.log("entro telefono vacio");
                validaEnvio = false;
            }
            if ($scope.viewEnvioTelefono && !$Validate.isNumber($scope.comprobanteServicio.telefonoEnvio, false, true)) {
                    validaEnvio = false;
                }
            if ($scope.viewEnvioTelefono && String($scope.comprobanteServicio.telefonoEnvio).length != 10) {
                console.log("entro tamaño telefono");
                validaEnvio = false;
            }
        }
        if (validaEnvio) {
            $('#modal-comprobante').modal('hide');
            $scope.cancelPS();
            $scope.generarComprobanteServicio();
            if ($scope.viewContentEnvio)
              $scope.envioComprobanteServicio();
        } else {
            $rootScope.messageShow("<strong>¡Ups!</strong> Ingrese sus datos de envio correctamente.");
        }
    }
  
      $scope.changeEnvioCorreo = function() {
        $scope.viewEnvioCorreo = true;
        $scope.viewEnvioTelefono = false;
        $scope.comprobanteServicio.telefonoEnvio = "";
        $scope.comprobanteServicio.correoEnvio = "";
  
      }
      $scope.changeEnvioTelefono = function() {
        $scope.viewEnvioCorreo = false;
        $scope.viewEnvioTelefono = true;
        $scope.comprobanteServicio.telefonoEnvio = "";
        $scope.comprobanteServicio.correoEnvio = "";
      }
  
      $scope.cancelarComprobanteServicios = function() {
        $scope.viewContentEnvio = false;
        $scope.viewEnvioCorreo = true;
        $scope.viewEnvioTelefono = false;
      }
  
      $scope.enviarComprobanteServicios = function() {
        $scope.viewContentEnvio = true;
        $scope.viewEnvioCorreo = true;
        $scope.viewEnvioTelefono = false;
        $scope.comprobanteServicio.correoEnvio = "";
        $scope.comprobanteServicio.telefonoEnvio = "";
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
  
      /*
      * MODAL COMPROBANTE
      */
      $scope.modalComprobante = function(){
              $("#modal-successPagoServicio").modal('hide');
              $('#modal-comprobante').modal('show');
          };
  
          $scope.closeModalComprobante = function()
          {
                  $('#modal-comprobante').modal('hide');
          };
  
  
    });
  });
  