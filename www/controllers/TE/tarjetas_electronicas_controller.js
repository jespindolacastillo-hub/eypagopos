app.controller('tarjetasElectronicasController', ['$scope', '$location', '$rootScope', '$recursosVM', '$modalVM', '$Validate', 'configAnalytics','$printService', function ($scope, $location, $rootScope, $recursosVM, $modalVM, $Validate, configAnalytics,$printService) {
        $rootScope.direccion = $location.path();
        $rootScope.viewSidebar = true;
        
        $rootScope.blockBackkeyDownAccion = 1;
        $scope.viewFormTE = false;
        $scope.disabledTE = true;
        $scope.ventaTE = {};
        $scope.viewContentEnvio = true;
        $scope.viewEnvioTelefono = true;
        $scope.viewEnvioCorreo = false;
        $rootScope.typeBolsa = 0;

        $scope.comprobante = {
                'correoEnvio': '',
                'telefonoEnvio': ''
        };
        if (!$rootScope.$$phase) $rootScope.$apply();

        $rootScope.backHeader = function () {
                // if ($rootScope.blockBackkeyDownAccion === 1)
                        window.location = "#home";
        }

        $scope.getHeightFormulario = function () {
                var height = $(window).height();
                var heightSaldos = ($('.headerSaldos').height() * 100) / height;
                $scope.heightFormulario = (66 + 22.25 - heightSaldos) + "vh";
                if (!$rootScope.$$phase) $rootScope.$apply();
        }

        $scope.goMosaicoTE = function () {
                $scope.viewFormTE = false;
                $rootScope.blockBackkeyDownAccion = 1;
                $scope.objTarjeta = {};
                $scope.ventaTE = {};
                $scope.disabledTE = true;
                if (!$rootScope.$$phase) $rootScope.$apply();
                $rootScope.typeBolsa = 0;
        };

        $scope.addToSaleTarjetaE = function (obj) {
                $scope.objTarjeta = obj;
                $scope.viewFormTE = true;
                $rootScope.blockBackkeyDownAccion = 0;
                $scope.imgCarrier = "img/general/te/" + obj.SKU + ".svg";
                $scope.disabledTE = false;
                if (!$rootScope.$$phase) $rootScope.$apply();
        }

        $scope.validateTE = function () {
                if (String($scope.ventaTE.phoneTE).length != 10) return false;
                if (!$scope.ventaTE.phoneTE || $scope.ventaTE.phoneTE == "") return false;
                if (!$scope.ventaTE.phoneConfirmTE || $scope.ventaTE.phoneConfirmTE == "") return false;
                if ($scope.ventaTE.phoneTE != $scope.ventaTE.phoneConfirmTE) return false;
                //Valida Email
                if(!$scope.ventaTE.email || !$Validate.isMail($scope.ventaTE.email)){
                        return false;
                }
                if($scope.ventaTE.email != $scope.ventaTE.confirmEmail ) return false;
                return true;
        }

        $scope.generatePaymentElectronicCards = function () {
                $scope.disabledTE = true;
                $(".download_text").html("Procesando transacción");
                $('#modalLoading').modal('show');
                if (!$rootScope.$$phase) $rootScope.$apply();

                var failFunction = function (msg) {
                        $scope.disabledTE = false;
                        $('#modalLoading').modal('hide');
                        if (!$rootScope.$$phase) $rootScope.$apply();
                        if (msg)
                                $scope.messageShow(msg);
                };

                if ($scope.validateTE()) {
                        var functionParam = function (param) {
                                $scope.objTarjeta.idVenta = new Date().getTime();
                                var cont = {
                                        "transaccion": {
                                                "infoTransaccion": {
                                                        "name": "",
                                                        "type": $scope.objTarjeta.Type,
                                                        "idTipoPago": "1",
                                                        "idTransSwitch": generateIdTransaction(infoService.idUsuarioOrigen)
                                                },
                                                "versionComisiones": versionComisiones,
                                                "aliasUsuarioOrigen": infoService.alias,
                                                "idUsuarioOrigen": parseInt(infoService.idUsuarioOrigen),
                                                "sku": $scope.objTarjeta.SKU,
                                                "celular": parseInt($scope.ventaTE.phoneTE),
                                                "email": $scope.ventaTE.email,
                                                "subTotal": parseFloat($scope.objTarjeta.Costo),
                                                "comision": parseFloat($scope.objTarjeta.Comision),
                                                "total": parseFloat($scope.objTarjeta.Costo),
                                                "ventaId": $scope.objTarjeta.idVenta,
                                                "idCajero": 0,
                                                "idShopper": 0,
                                                "lealtadId": 0,
                                                "bolsaTA": parseInt($rootScope.typeBolsa)
                                        }
                                };

                                let cantidadIntentos = 12;
                                let intento = 0;
                                let requestTE = null;

                                let fSuccess = function (ContEncripter) {
                                        if (requestTE == null) {
                                                requestTE = {
                                                        "request": {
                                                                "cont": ContEncripter,
                                                                "param": param
                                                        }
                                                };
                                        }

                                        if (intento < cantidadIntentos) {
                                                intento++;
                                                var tiempoEspera = 0;//0 Segundos
                                                if (intento > 1) {
                                                        tiempoEspera = 10000;//10 Segundos
                                                        console.log("Espera para enviar reintento " + tiempoEspera + "milis");
                                                }

                                                var successTransactionTE = function (objService) { //Aquí me quede
                                                        if (objService.response.error && objService.response.error != "false") {
                                                                if(objService.response.idError === "-3"){//Transaccion en proceso
                                                                        fSuccess(ContEncripter);
                                                                }else{
                                                                        failFunction("¡Error " + objService.response.idError + "! " + objService.response.msg);
                                                                }                                                        
                                                        } else {
                                                                var fSuccessD = function (registroResp) {
        
                                                                        var objResp = JSON.parse(registroResp);
        
                                                                        if (objResp.approved == true) {
        
                                                                                var objectTarjetas = {
                                                                                        'fecha': objResp.fecha,
                                                                                        'subTotal': objResp.subTotal,
                                                                                        'celular': $scope.ventaTE.phoneTE,
                                                                                        'te': $scope.objTarjeta.upc,
                                                                                        'responsable': $scope.objTarjeta.responsable,
                                                                                        'canje': $scope.objTarjeta.canje,
                                                                                        'vigencia': $scope.objTarjeta.vigencia,
                                                                                        'correo': $scope.objTarjeta.correo,
                                                                                        'telefonoDistribuidorMx': $scope.objTarjeta.telefonoDistribuidorMx,
                                                                                        'carrier': $scope.objTarjeta.carrier
                                                                                };
        
                                                                                $scope.responseTE = {
                                                                                        carrier: objectTarjetas.carrier,
                                                                                        numero: objectTarjetas.phoneTE,
                                                                                        folio: objResp.folio,
                                                                                        total: objResp.subTotal,
                                                                                        hora: objResp.hora,
                                                                                        descripcion: $scope.objTarjeta.Descripcion,
                                                                                        codAut: objResp.authCode
                                                                                };
        
                                                                                $('#modalLoading').modal('hide');
                                                                                // infoService.saldoBE = parseFloat(objResp.saldoBolsa);
                                                                                // $rootScope.saldoBE = infoService.saldoBE;
                                                                                if(objResp.saldoBolsa){
                                                                                        infoService.saldoBE = parseFloat(objResp.saldoBolsa);
                                                                                        $rootScope.saldoBE = infoService.saldoBE;
                                                                                        var datasTest = {
                                                                                                "saldoBE": parseFloat(objResp.saldoBolsa)
                                                                                        };
                                                                                        if(objResp.saldoBolsaTA){
                                                                                                infoService.saldoCO = parseFloat(objResp.saldoBolsaTA);
                                                                                                $rootScope.saldoCO = infoService.saldoCO;
                                                                                                datasTest.saldoCO = parseFloat(objResp.saldoBolsaTA);
                                                                                        }
                                                                        
                                                                                        dbSql.updateRows("tb_usuarioVM", datasTest, [], [], null);
                                                                                }
        
        
        
                                                                                $scope.ProcesoInternoVenta();
                                                                                if($rootScope.isTPVSmartPOS){
                                                                                        $rootScope.modal_printingTPV();
                                                                                        $printService.imprimirTicketSmartPOSTE(angular.copy($scope.responseTE),objResp.fecha, angular.copy($scope.ventaTE.phoneTE)).then(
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
                                                                        } else {
                                                                                if (objResp.versionComisiones) {
                                                                                        versionComisiones = objResp.versionComisiones;
                                                                                        datasTest = {
                                                                                                versionComisiones: versionComisiones
                                                                                        };
                                                                                        dbSql.updateRows("VersionInformation", datasTest, [], [], null);
                                                                                }
                                                                                $scope.goMosaicoTE();
                                                                                $scope.messageShow("¡Error! No se pudo generar la acción, intentelo nuevamente.");
                                                                        }
                                                                }
        
                                                                desencriptarThread(objService.response.msg, fSuccessD, failFunction, null, null, infoService.key);
        
                                                        }
                                                }

                                                //Hace Pausa
                                                setTimeout(function () {
                                                        servicioPOSTVentaTE(JSON.stringify(requestTE), successTransactionTE, fSuccess, "Tarjetas electronicas");
                                                }, tiempoEspera);
                                        }else{
                                                $scope.disabledTE = false;
                                                $('#modalLoading').modal('hide');
                                                if (!$rootScope.$$phase) $rootScope.$apply();
                                                $scope.messageShow('<strong>¡Error!</strong> Verifique su conexión a internet e intente nuevamente.');
                                        }                                        
                                }
                                encriptarThread(JSON.stringify(cont), fSuccess, failFunction, null, "", infoService.key);
                        }

                        getNewParamServiceThreadLamda(failFunction, functionParam, passphrase);

                } else {
                        failFunction("<strong>¡Ups!</strong> Verifique la información.");
                }
        }

        $scope.ProcesoInternoVenta = function () {
                let date = new Date();
                let fecha = date.getFullYear() + "-" + twoDigitNumber(date.getMonth() + 1) + "-" + twoDigitNumber(date.getDate()) + " " + twoDigitNumber(date.getHours()) + ":" + twoDigitNumber(date.getMinutes()) + ":" + twoDigitNumber(date.getSeconds()) + "." + (String(date.getMilliseconds())).substring(0, 2);
                var objProducts = {
                        idVenta: String(parseInt($scope.objTarjeta.idVenta)),
                        idProd: $scope.objTarjeta.SKU,
                        cantidad: 0,
                        PrecioVenta: $scope.objTarjeta.Costo,
                        PrecioCompra: 0,
                        gananciaNeta: 0,
                        descuento: 0,
                        subtotal: $scope.objTarjeta.Costo,
                        total: $scope.objTarjeta.Costo,
                        idSalidaGranel: 0,
                        productoExistencia: 0,
                        rotacion: 0,
                        totalComisionTarjeta: 0,
                        idOferta: 0,
                        idOdp: 0,
                        numOfertas: 0,
                        reembolsoTotal: 0,
                        numeroReembolso: 0,
                        fraudeId: 0,
                        idPaquete: 0,
                        nombre: $scope.objTarjeta.descripcion
                };

                var ventaNueva = {
                        "id": $scope.objTarjeta.idVenta,
                        "idCajero": -1,
                        "total": $scope.objTarjeta.Costo,
                        "tipoPago": "1",
                        "fecha": fecha,
                        "upload": false,
                        "numIntentos": 0,
                        "cambio": 0,
                        "pago": $scope.objTarjeta.Costo,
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
                $scope.GuardarVenta(objProducts, ventaNueva);
        }

        $scope.GuardarVenta = function (objectsProducts, ventaNueva) {
                var fSuccess = function (tx, rs) {
                        var funcSucc = function () {
                                let date = new Date();
                                let fecha = date.getFullYear() + "-" + twoDigitNumber(date.getMonth() + 1) + "-" + twoDigitNumber(date.getDate()) + " " + twoDigitNumber(date.getHours()) + ":" + twoDigitNumber(date.getMinutes()) + ":" + twoDigitNumber(date.getSeconds()) + "." + (String(date.getMilliseconds())).substring(0, 2);
                                let fechaVenta = (new Date(fecha)).getTime();
                                var entradaDinero = {
                                        "id": date.getFullYear() + twoDigitNumber(date.getMonth() + 1) + twoDigitNumber(date.getDate()) + twoDigitNumber(date.getHours()) + twoDigitNumber(date.getMinutes()) + twoDigitNumber(date.getSeconds()),
                                        "idCorte": "", // insertar el id de corte actual
                                        "idVenta": ventaNueva.id,
                                        "fecha": fecha,
                                        "idCajero": 0, //insertar id de cajero que realizo la venta
                                        "tipo": TIPO_VENTA,
                                        "descripcion": "",
                                        "cantidad": ventaNueva.total
                                };

                                $scope.sendTPVSale(ventaNueva);
                                $scope.goMosaicoTE();
                        }

                        dbSql.insertRow("tb_salidas_detalle_ventas_vm", objectsProducts, funcSucc);
                };
                dbSql.insertRow("tb_salidas_ventas_vm", ventaNueva, fSuccess);
        }

        $scope.sendTPVSale = function (ventaNueva) {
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

                var functionSuccess = function () {
                        $scope.sendSaleProcess();
                }
                dbSql.insertRow("Synchronization", objSinc, functionSuccess);
        }

        //Funciones comprobante
        $scope.changeEnvioCorreo = function () {
                $scope.viewEnvioCorreo = true;
                $scope.viewEnvioTelefono = false;
                $scope.comprobante.telefonoEnvio = "";
                $scope.comprobante.correoEnvio = "";

        }

        $scope.changeEnvioTelefono = function () {
                $scope.viewEnvioCorreo = false;
                $scope.viewEnvioTelefono = true;
                $scope.comprobante.telefonoEnvio = "";
                $scope.comprobante.correoEnvio = "";
        }

        $scope.validarDatosComprobante = function () {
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

        $scope.modalComprobante = function () {
                $("#modal-successTE").modal('hide');
                $('#modal-comprobante').modal('show');
        };

        $scope.closeModalComprobante = function () {
                $('#modal-comprobante').modal('hide');
        };

        $scope.generaComprobanteCompra = function (ventaNueva) {
                var fechaHora = ventaNueva.fecha.split(" ");
                var hora = fechaHora[1].split(".")[0];
                var subtotalIVA = 0;
                var listaProducto = [];
                var productoTicket = {
                        "id_prod": (-1),
                        "importe": $scope.responseTE.total,
                        "unidad": "PZA",
                        "precioUnitario": $scope.responseTE.total.toFixed(2),
                        "cantidad": 1,
                        "descripcion": $scope.responseTE.descripcion
                }
                listaProducto.push(productoTicket);
                var totalDescuento = 0;
                var subTotalFin = $scope.responseTE.total;
                subTotalFin = subTotalFin - totalDescuento;
                var subtotal = subTotalFin / 1.16;
                subtotal = parseFloat(subtotal.toFixed(2));
                var iva = subTotalFin - subtotal;
                var usuarioTicket = (infoService.usuarioCajero) ? infoService.usuarioCajero : "Administrador";
                var dataTicket = {
                        "numAutorizacion": $scope.responseTE.AutCod,
                        "carrier": $scope.responseTE.carrier,
                        "tienda": $scope.nombreMacario,
                        "folioVenta": $scope.responseTE.folio,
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

                $("#modal-successTE").modal('show').on('hidden.bs.modal', function () {
                        $scope.objectDataServicePayment = {};
                        $rootScope.blockBackkeyDown = false;
                });
        }

        $scope.enviarComprobanteCompra = function () {
                if (!$scope.viewContentEnvio) return;
                var tipoServicio = 0;
                var referencia = "";
                var claveFormato = "";
                if ($scope.viewEnvioCorreo) {
                        tipoServicio = 1;
                        referencia = $scope.comprobante.correoEnvio;
                        claveFormato = 'TicketEPP';
                        if (dbSql != null) {

                                var queryEmailSuccess = function (tx, rs) {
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

                                var queryPhoneSuccess = function (tx, rs) {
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


        /** AUTOCOMPLETE */
        $scope.getEmailFromDb = function (searchText) {
                $scope.emailsFromDB = [];
                console.log("AUTOCOMPLETE EMAIL", "ENTRO");
                if (dbSql != null) {

                        var queryEmailSuccess = function (tx, rs) {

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

        $scope.buscarEmailFromNav = function (servicio = false) {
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

        $scope.selectedEmail = function (email, servicio = false) {
                var subSearch = "";
                if (servicio)
                        $scope.comprobanteServicio.correoEnvio = email;
                else
                        $scope.comprobante.correoEnvio = email;
                $scope.emailsFromDB = [];
        }

        $scope.getPhoneFromDb = function (searchText) {
                $scope.phonesFromDB = [];
                console.log("AUTOCOMPLETE PHONE", "ENTRO");
                if (dbSql != null) {

                        var queryPhoneSuccess = function (tx, rs) {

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


        $scope.buscarPhoneFromNav = function (servicio = false) {
                var subSearch = "";
                if (servicio)
                        subSearch = $scope.comprobanteServicio.telefonoEnvio;
                else
                        subSearch = $scope.comprobante.telefonoEnvio;
                if (subSearch != null && subSearch != "") {
                        $scope.getPhoneFromDb(subSearch);
                }
        }

        $scope.selectedPhone = function (phone, servicio = false) {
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
        $scope.reenvioComprobante = function (idReenvio) {
                $scope.arrayReenvio = [];
                $scope.dataTicketTPV.total = $scope.objProducts.total;
                $scope.dataTicketTPV.efectivo = $scope.objProducts.total;
                $scope.dataTicketTPV.cambio = 0;
                $scope.dataTicketTPV.clienteFiado = "";
                dataTPV = angular.copy($scope.dataTicketTPV);
                $scope.ofertas = [];
                var data = {};

                if (typeof $scope.arrayComprobanteServicio != "undefined" && $scope.arrayComprobanteServicio.length > 0) {
                        $.each($scope.arrayComprobanteServicio, function (index, value) {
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
                if (!$scope.$$phase) $scope.$apply();
                var enviadoReenvio = false;

                if ($rootScope.networkStatusConnection) {
                        firebase.database().ref("Tiendas/" + idTienda + "/reenvioComprobante/" + idReenvio).set($scope.arrayReenvio);
                        enviadoReenvio = true;
                }
                console.log("reenvio comprobante", $scope.arrayReenvio);

                $.each($scope.arrayReenvio, function (index, value) {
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
                        var functionSuccess = function () {
                                console.log("reenvio comprobante exitoso");
                        }
                        dbSql.insertRow("tb_reenvio_comprobante", dataReenvio, functionSuccess);
                });
                $scope.limpiarReenvioComprobante();
        }

        $scope.limpiarReenvioComprobante = function () {
                $scope.arrayComprobanteServicio = [];
                $scope.dataEnvioQpay = null;
                $scope.arrayReenvio = [];
                $scope.ticketVenta = {};
        }

        //Método que formatea un objeto date, recibe el formato y el date, regresa un string
        $scope.formatDate = function (date, format) {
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
        //Funciones comprobante FIN
}]);
