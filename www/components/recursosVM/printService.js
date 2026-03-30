'use strict';
/*
* Modulo para gestionar la sincronizacion de informacion con el servidor
*/
angular.module('app.printService', [])

    .factory('$printService', ['$rootScope', '$q', 'DatecsPrinter', '$filter', function ($rootScope, $q, DatecsPrinter, $filter) {
        return {
            /**
             * Funcion para imprimir en TPV, se replica misma funcion en controller mi negocio para re-impresion.
             * cualquier cambio en esta funcion tambien deberia cambiarse en la otra funcion.
             *
             */
            imprimirTicketTPV: function (fecha, id, nombreMacario, ventaParaImprimir, ticketVenta, ofertas, clienteSeleccionado) {
                var deferred = $q.defer();
                if ($rootScope.isTPV) {
                    var arregloParaImprimir = [];
                    var fechaHora = fecha.split(" ");
                    var hora = fechaHora[1].split(".")[0];
                    arregloParaImprimir.push("\n\n");
                    arregloParaImprimir.push("Align_Center");
                    arregloParaImprimir.push(nombreMacario + "\n\n");
                    arregloParaImprimir.push("Align_Left");
                    arregloParaImprimir.push("Venta: " + id + "\n");
                    arregloParaImprimir.push("Align_Left");
                    arregloParaImprimir.push(fechaHora[0] + "              " + hora + "\n\n");
                    arregloParaImprimir.push("Align_Left");
                    arregloParaImprimir.push("Cant.    Uni.   Pre.Uni. Importe\n");
                    arregloParaImprimir.push("Align_Left");
                    var subtotalTicket = 0;

                    for (var i = 0; i < ventaParaImprimir.length; i++) {
                        var importe = 0;
                        if (ventaParaImprimir[i].isAgranel) {
                            var pza = (ventaParaImprimir[i].infoGranel[0].numProdExistencia / parseFloat(ventaParaImprimir[i].infoGranel[0].quantityGranel).toFixed(3));
                            var impt = parseFloat(ventaParaImprimir[i].precioVenta).toFixed(2) / pza;
                            importe = (pza * impt);
                            arregloParaImprimir.push(ventaParaImprimir[i].nombre.substring(0, 30) + "\n");
                            arregloParaImprimir.push("   " + pza + "     " + "PZA" + "    " + impt.toFixed(2) + "    " + parseFloat(ventaParaImprimir[i].precioVenta).toFixed(2) + "\n");
                        } else {
                            importe = (ventaParaImprimir[i].precioVenta * ventaParaImprimir[i].numProdExistencia);

                            arregloParaImprimir.push(ventaParaImprimir[i].nombre.substring(0, 30) + "\n");
                            arregloParaImprimir.push("   " + ventaParaImprimir[i].numProdExistencia + "     " +
                                "PZA" + "    " +
                                parseFloat(ventaParaImprimir[i].precioVenta).toFixed(2) + "    " +
                                parseFloat(importe).toFixed(2) + "\n");
                        }
                        subtotalTicket += importe;
                    }
                    $.each(ofertas, function (index, value) {
                        arregloParaImprimir.push("Align_Left");
                        arregloParaImprimir.push(value.offerDescription + "\n");
                        arregloParaImprimir.push("Align_Right");
                        arregloParaImprimir.push("-" + value.totalDiscount + "\n");
                    });
                    var usuarioTicket = (infoService.usuarioCajero) ? infoService.usuarioCajero : "Administrador";
                    arregloParaImprimir.push("Align_Right");
                    arregloParaImprimir.push("==============\n");
                    arregloParaImprimir.push("Subtotal: $" + subtotalTicket.toFixed(2) + "\n");
                    arregloParaImprimir.push("Total: $" + ticketVenta.total + "\n");
                    arregloParaImprimir.push("Efectivo: $" + ticketVenta.efectivo + "\n");
                    arregloParaImprimir.push("Cambio: $" + ticketVenta.cambio + "\n\n\n");
                    arregloParaImprimir.push("Align_Center");
                    arregloParaImprimir.push("Atendido por: " + usuarioTicket + "\n");
                    arregloParaImprimir.push("Tipo de Pago: " + ticketVenta.tipoPago + "\n");
                    if (clienteSeleccionado && ticketVenta.tipoPago == "Fiado") {
                        arregloParaImprimir.push("Cliente : " + ((clienteSeleccionado.nombre ? clienteSeleccionado.nombre : " ") +
                            " " + (clienteSeleccionado.apMaterno ? clienteSeleccionado.apMaterno : " ") +
                            " " + (clienteSeleccionado.apPaterno ? clienteSeleccionado.apPaterno : " ")).substring(0, 30) + "\n");
                    }
                    arregloParaImprimir.push("Gracias por su compra\n");
                    PluginPuertosTPV.imprimir(arregloParaImprimir);
                    deferred.resolve("OK");
                } else {
                    deferred.reject("No es una TPV Naranja.");
                }
                return deferred.promise;
            },
            imprimirTicketBluetooth: function (fecha, id, nombreMacario, ventaParaImprimir, ticketVenta, ofertas, clienteSeleccionado) {
                var deferred = $q.defer();

                var functionPrint = function () {
                    DatecsPrinter.feedPaper(100)
                        .then(function () {
                            if (printer.name == "Printer001") {//Abre cajón de dinero
                                return DatecsPrinter.writeHex('1B700032FA');
                            } else {
                                return null;
                            }
                        })
                        .then(function () {
                            var fechaHora = fecha.split(" ");
                            var hora = fechaHora[1].split(".")[0];

                            var subtotalTicket = 0;

                            var productosImpresion = "";
                            for (var i = 0; i < ventaParaImprimir.length; i++) {
                                var importe = 0;
                                if (ventaParaImprimir[i].isAgranel) {
                                    var pza = (ventaParaImprimir[i].infoGranel[0].numProdExistencia / parseFloat(ventaParaImprimir[i].infoGranel[0].quantityGranel).toFixed(3));
                                    var impt = parseFloat(ventaParaImprimir[i].precioVenta).toFixed(2) / pza;
                                    importe = (pza * impt);
                                    productosImpresion += ventaParaImprimir[i].nombre.substring(0, 30) + "{br}";
                                    productosImpresion += "   " + pza + "     " + "PZA" + "    " + impt.toFixed(2) + "    " + parseFloat(ventaParaImprimir[i].precioVenta).toFixed(2) + "{br}";
                                } else {
                                    importe = (ventaParaImprimir[i].precioVenta * ventaParaImprimir[i].numProdExistencia);

                                    productosImpresion += ventaParaImprimir[i].nombre.substring(0, 30) + "{br}";
                                    productosImpresion += "   " + ventaParaImprimir[i].numProdExistencia + "     " +
                                        "PZA" + "    " +
                                        parseFloat(ventaParaImprimir[i].precioVenta).toFixed(2) + "    " +
                                        parseFloat(importe).toFixed(2) + "{br}";
                                }
                                subtotalTicket += importe;
                            }

                            $.each(ofertas, function (index, value) {
                                productosImpresion += value.offerDescription + "{br}";
                                productosImpresion += "-" + value.totalDiscount + "{br}";
                            });

                            var usuarioTicket = (infoService.usuarioCajero) ? infoService.usuarioCajero : "Administrador";
                            productosImpresion += "{right}";
                            productosImpresion += "=============={br}";
                            productosImpresion += "Subtotal: $" + subtotalTicket.toFixed(2) + "{br}";
                            productosImpresion += "Total: $" + ticketVenta.total + "{br}";
                            productosImpresion += "Efectivo: $" + ticketVenta.efectivo + "{br}";
                            productosImpresion += "Cambio: $" + ticketVenta.cambio + "{br}{br}{br}";
                            productosImpresion += "{center}";
                            productosImpresion += "Atendido por: " + usuarioTicket + "{br}";
                            productosImpresion += "Tipo de Pago: " + ticketVenta.tipoPago + "{br}";
                            if (clienteSeleccionado && ticketVenta.tipoPago == "Fiado") {
                                productosImpresion += "Cliente : " + ((clienteSeleccionado.nombre ? clienteSeleccionado.nombre : " ") +
                                    " " + (clienteSeleccionado.apMaterno ? clienteSeleccionado.apMaterno : " ") +
                                    " " + (clienteSeleccionado.apPaterno ? clienteSeleccionado.apPaterno : " ")).substring(0, 30) + "{br}";
                            }
                            productosImpresion += "Gracias por su compra{br}";

                            return DatecsPrinter.printText(
                                "{br} {br}" +
                                "{center}" + nombreMacario + "{br} {br}" +
                                "{left}Venta: " + id + "{br}" +
                                fechaHora[0] + "              " + hora + "{br} {br}" +
                                "Cant.    Uni.   Pre.Uni. Importe{br}" +
                                productosImpresion
                            );
                        })
                        .then(function (success) {
                            return DatecsPrinter.feedPaper(100);
                        })
                        .then(function () {
                            deferred.resolve("OK");
                        })
                        .catch(function (error) {
                            console.error("No fue posible conectar la impresora.");
                            deferred.reject("No fue posible conectar la impresora: " + error);
                        });
                };

                DatecsPrinter.getStatus()
                    .then(function (status) {
                        console.log('Estatus impresora: ' + status);
                        return DatecsPrinter.listBluetoothDevices();
                    })
                    .then(function (addresses) {
                        functionPrint();
                    })
                    .catch(function (error) {
                        console.error("Impresora no conectada, se intenta iniciar conexion.");
                        DatecsPrinter.listBluetoothDevices()
                            .then(function (addresses) {
                                for (var cont = 0; addresses.length; cont++) {
                                    var device = addresses[cont];
                                    if (device.address == printer.macAddress) {
                                        return DatecsPrinter.connect(device);
                                    }
                                }
                            })
                            .then(function () {
                                functionPrint();
                            })
                            .catch(function (error) {
                                console.error("No fue posible conectar la impresora: " + error);
                            });
                    });
                return deferred.promise;
            },
            imprimirTicketSmartPOS: function (fecha, id, nombreMacario, ventaParaImprimir, ticketVenta, ofertas, clienteSeleccionado) {
                var deferred = $q.defer();
                            $rootScope.permisosStorageTPVRoja().then(
                                function(){
                                        var fechaHora = fecha.split(" ");
                                        var hora = fechaHora[1].split(".")[0];
            
                                        var subtotalTicket = 0;
            
                                        var productosImpresion = "";
                                        for (var i = 0; i < ventaParaImprimir.length; i++) {
                                            var importe = 0;
                                            if (ventaParaImprimir[i].isAgranel) {
                                                var pza = (ventaParaImprimir[i].infoGranel[0].numProdExistencia / parseFloat(ventaParaImprimir[i].infoGranel[0].quantityGranel).toFixed(3));
                                                var impt = parseFloat(ventaParaImprimir[i].precioVenta).toFixed(2) / pza;
                                                importe = (pza * impt);
                                                productosImpresion += ventaParaImprimir[i].nombre.substring(0, 30) + "\n";
                                                productosImpresion += "   " + pza + "     " + "PZA" + "    " + impt.toFixed(2) + "    " + parseFloat(ventaParaImprimir[i].precioVenta).toFixed(2) + "\n";
                                            } else {
                                                importe = (ventaParaImprimir[i].precioVenta * ventaParaImprimir[i].numProdExistencia);
            
                                                productosImpresion += ventaParaImprimir[i].nombre.substring(0, 30) + "\n";
                                                productosImpresion += "   " + ventaParaImprimir[i].numProdExistencia + "     " +
                                                    "PZA" + "    " +
                                                    parseFloat(ventaParaImprimir[i].precioVenta).toFixed(2) + "    " +
                                                    parseFloat(importe).toFixed(2) + "\n";
                                            }
                                            subtotalTicket += importe;
                                        }
            
                                        $.each(ofertas, function (index, value) {
                                            productosImpresion += value.offerDescription + "\n";
                                            productosImpresion += "-" + value.totalDiscount + "\n";
                                        });
            
                                        var usuarioTicket = (infoService.usuarioCajero) ? infoService.usuarioCajero : "Administrador";
                                        productosImpresion += "{right}";
                                        productosImpresion += "==============\n";
                                        productosImpresion += "Subtotal: $" + subtotalTicket.toFixed(2) + "\n";
                                        productosImpresion += "Total: $" + ticketVenta.total + "\n";
                                        productosImpresion += "Efectivo: $" + ticketVenta.efectivo + "\n";
                                        productosImpresion += "Cambio: $" + ticketVenta.cambio + "\n\n\n";
                                        productosImpresion += "{center}";
                                        productosImpresion += "Atendido por: " + usuarioTicket + "\n";
                                        productosImpresion += "Tipo de Pago: " + ticketVenta.tipoPago + "\n";
                                        if (clienteSeleccionado && ticketVenta.tipoPago == "Fiado") {
                                            productosImpresion += "Cliente : " + ((clienteSeleccionado.nombre ? clienteSeleccionado.nombre : " ") +
                                                " " + (clienteSeleccionado.apMaterno ? clienteSeleccionado.apMaterno : " ") +
                                                " " + (clienteSeleccionado.apPaterno ? clienteSeleccionado.apPaterno : " ")).substring(0, 30) + "\n";
                                        }
                                        productosImpresion += "Gracias por su compra\n";
                                
                                        Plugin_POS.imprimirStr("\n \n" +
                                        "{center}" + nombreMacario + "\n \n" +
                                        "{left}Venta: " + id + "\n" +
                                        fechaHora[0] + "              " + hora + "\n \n" +
                                        "Cant.    Uni.   Pre.Uni. Importe\n" +
                                        productosImpresion, deferred.resolve, deferred.reject);
                                }
                            ).catch(function (error) {
                                deferred.reject("Sin permisos de escritura, agregue permisos de ajustes de la aplicación");
                            });


                return deferred.promise;
            },
            imprimirVoucherQpay: function (ticketInfo, nombreMacario, transaccionQpay, montoQPS, firmaFlag) {
                var deferred = $q.defer();
                if ($rootScope.isTPV) {
                    var ticketTarjetaPago = [];
                    ticketTarjetaPago.push("Align_Center");
                    ticketTarjetaPago.push("BANORTE\n");
                    ticketTarjetaPago.push(ticketInfo.Afiliacion + "\n");
                    ticketTarjetaPago.push("VENTA\n");
                    ticketTarjetaPago.push(ticketInfo.NombreAfiliacion + "\n");

                    ticketTarjetaPago.push("Compra realizada en :\n");
                    ticketTarjetaPago.push(nombreMacario + "\n");
                    if (infoService.ubicacion && infoService.ubicacion.estado) {
                        ticketTarjetaPago.push($rootScope.removeAccents(infoService.ubicacion.calle) + " No. " + $rootScope.removeAccents(infoService.ubicacion.numero) + "\n");
                        ticketTarjetaPago.push("Col. " + $rootScope.removeAccents(infoService.ubicacion.colonia) + "\n");
                        ticketTarjetaPago.push($rootScope.removeAccents(infoService.ubicacion.ciudad) + " " + $rootScope.removeAccents(infoService.ubicacion.estado) + "\n");
                        ticketTarjetaPago.push("C.P.: " + $rootScope.removeAccents(infoService.ubicacion.cp) + "\n\n");
                    } else {
                        ticketTarjetaPago.push("Laguna de Terminos 221 L04\n");
                        ticketTarjetaPago.push("Col. Granada\n");
                        ticketTarjetaPago.push("Miguel Hidalgo CDMX\n");
                        ticketTarjetaPago.push("C.P.: 11520\n\n");
                    }

                    ticketTarjetaPago.push(ticketInfo.FechaTransaccion + "" + ticketInfo.HoraTransaccion + "\n\n");

                    ticketTarjetaPago.push("APROBADA " + ticketInfo.CodigoAprobacion + "\n");
                    ticketTarjetaPago.push(ticketInfo.MarcaTarjeta + "/" + ticketInfo.TipoTarjeta + "/" + ticketInfo.BancoEmisor + "\n");
                    ticketTarjetaPago.push("Align_Left");
                    ticketTarjetaPago.push("No. Tarjeta: ************" + ticketInfo.DigitosTarjeta + "\n");
                    ticketTarjetaPago.push("Vigencia: " + ticketInfo.Vigencia + "\n");;
                    ticketTarjetaPago.push("Importe: " + ticketInfo.Monto + "\n\n");

                    ticketTarjetaPago.push("TERMINAL ID: " + ticketInfo.TerminalID + "\n");
                    ticketTarjetaPago.push("NO. DE CONTROL: " + ticketInfo.NumeroControl + "\n");
                    ticketTarjetaPago.push("Referencia: " + ticketInfo.Referencia + "\n\n");

                    if (ticketInfo.AID != "") {
                        if (ticketInfo.AMEX != "NO") {
                            ticketTarjetaPago.push("ARQC: " + ticketInfo.ARQC + "\n");
                        }
                        ticketTarjetaPago.push("AID: " + ticketInfo.AID + "\n");
                        ticketTarjetaPago.push("TVR: " + ticketInfo.TVR + "\n");
                        ticketTarjetaPago.push("TSI: " + ticketInfo.TSI + "\n");
                        ticketTarjetaPago.push("APN: " + ticketInfo.APN + "\n\n\n");
                    }

                    if (firmaFlag) {
                        if (transaccionQpay.CVM != 'AUTORIZADO_MEDIANTE_FIRMA_ELECTRONICA') {
                            if (parseFloat(ticketInfo.Monto) > montoQPS) {
                                ticketTarjetaPago.push("Firma___________________________\n");
                            } else {
                                ticketTarjetaPago.push("AUTORIZADO SIN FIRMA\n");
                            }
                        } else {
                            ticketTarjetaPago.push("AUTORIZADO MEDIANTE FIRMA\n");
                            ticketTarjetaPago.push("ELECTRONICA\n\n");
                        }
                    } else {
                        ticketTarjetaPago.push("Align_Center");
                        ticketTarjetaPago.push("- COPIA CLIENTE -\n\n");
                    }
                    ticketTarjetaPago.push("Align_Center");
                    ticketTarjetaPago.push("Cliente \n\n");
                    ticketTarjetaPago.push("POR ESTE PAGARE ME OBLIGO INCONDICIONALMENTE A PAGAR A LA ORDEN DEL BANCO EMISOR EL IMPORTE TOTAL DE ESTE TITULO EN LOS TERMINOS DE CONTRATO SUSCRITO PARA EL USO DE ESTA TARJETA DE CREDITO. EN EL CASO DE OPERACIONES CON TARJETA DE DEBITO, EXPRESAMENTE RECONOZCO Y ACEPTO QUE ESTE RECIBO ES EL COMPROBANTE DE LA OPERACION REALIZADA, MISMA QUE CONSIGNA EN EL PRESENTE PAGARE Y TENDRA PLENO VALOR PROBATORIO Y FUERZA LEGAL, EN VIRTUD DE LO QUE FIRME PERSONALMENTE Y/O DIGITE MI NUMERO DE IDENTIFICACION PERSONAL COMO FIRMA ELECTRONICA, EL CUAL ES EXCLUSIVO DE MI RESPONSABILIDAD MANIFESTANDO PLENA CONFORMIDAD AL RESPECTO. EL PRESENTE PAGARE ES NEGOCIABLE UNICAMENTE CON INSTITUCIONES BANCARIAS.");
                    ticketTarjetaPago.push("\n");

                    PluginPuertosTPV.imprimir(ticketTarjetaPago);
                    deferred.resolve("OK");
                } else {
                    deferred.reject("No es una TPV Naranja.");
                }
                return deferred.promise;
            },
            imprimirVoucherQpayBluetooth: function (ticketInfo, nombreMacario, transaccionQpay, montoQPS, firmaFlag) {
                var deferred = $q.defer();
                var ticketTarjetaPago = "";

                ticketTarjetaPago += "{center}";
                ticketTarjetaPago += "BANORTE{br}";
                ticketTarjetaPago += ticketInfo.Afiliacion + "{br}";
                ticketTarjetaPago += "VENTA{br}";
                ticketTarjetaPago += ticketInfo.NombreAfiliacion + "{br}";

                ticketTarjetaPago += "Compra realizada en :{br}";
                ticketTarjetaPago += nombreMacario + "{br}";
                if (infoService.ubicacion && infoService.ubicacion.estado) {
                    ticketTarjetaPago += $rootScope.removeAccents(infoService.ubicacion.calle) + " No. " + $rootScope.removeAccents(infoService.ubicacion.numero) + "{br}";
                    ticketTarjetaPago += "Col. " + $rootScope.removeAccents(infoService.ubicacion.colonia) + "{br}";
                    ticketTarjetaPago += $rootScope.removeAccents(infoService.ubicacion.ciudad) + " " + $rootScope.removeAccents(infoService.ubicacion.estado) + "{br}";
                    ticketTarjetaPago += "C.P.: " + $rootScope.removeAccents(infoService.ubicacion.cp) + "{br}";
                } else {
                    ticketTarjetaPago += "Laguna de Terminos 221 L04{br}";
                    ticketTarjetaPago += "Col. Granada{br}";
                    ticketTarjetaPago += "Miguel Hidalgo CDMX{br}";
                    ticketTarjetaPago += "C.P.: 11520{br}";
                }

                ticketTarjetaPago += ticketInfo.FechaTransaccion + " " + ticketInfo.HoraTransaccion + "{br} {br}";

                ticketTarjetaPago += "APROBADA " + ticketInfo.CodigoAprobacion + "{br}";
                ticketTarjetaPago += ticketInfo.MarcaTarjeta + "/" + ticketInfo.TipoTarjeta + "/" + ticketInfo.BancoEmisor + "{br}";
                ticketTarjetaPago += "{left}";
                ticketTarjetaPago += "No. Tarjeta: ************" + ticketInfo.DigitosTarjeta + "{br}";
                ticketTarjetaPago += "Vigencia: " + ticketInfo.Vigencia + "{br}";
                ticketTarjetaPago += "Importe: " + ticketInfo.Monto + "{br} {br}";

                ticketTarjetaPago += "TERMINAL ID: " + ticketInfo.TerminalID + "{br}";
                ticketTarjetaPago += "NO. DE CONTROL: " + ticketInfo.NumeroControl + "{br}";
                ticketTarjetaPago += "Referencia: " + ticketInfo.Referencia + "{br} {br}";

                if (ticketInfo.AID != "") {
                    if (ticketInfo.AMEX != "NO") {
                        ticketTarjetaPago += "ARQC: " + ticketInfo.ARQC + "{br}";
                    }
                    ticketTarjetaPago += "AID: " + ticketInfo.AID + "{br}";
                    ticketTarjetaPago += "TVR: " + ticketInfo.TVR + "{br}";
                    ticketTarjetaPago += "TSI: " + ticketInfo.TSI + "{br}";
                    ticketTarjetaPago += "APN: " + ticketInfo.APN + "{br} {br} {br}";
                }

                if (firmaFlag) {
                    if (transaccionQpay.CVM != 'AUTORIZADO_MEDIANTE_FIRMA_ELECTRONICA') {
                        if (parseFloat(ticketInfo.Monto) > montoQPS) {
                            ticketTarjetaPago += "{br} {br}Firma___________________________{br}";
                        } else {
                            ticketTarjetaPago += "AUTORIZADO SIN FIRMA{br}";
                        }
                    } else {
                        ticketTarjetaPago += "AUTORIZADO MEDIANTE FIRMA{br}";
                        ticketTarjetaPago += "ELECTRONICA{br}";
                    }
                } else {
                    ticketTarjetaPago += "{center}";
                    ticketTarjetaPago += "- COPIA CLIENTE -{br} {br}";
                }
                ticketTarjetaPago += "{center}";
                ticketTarjetaPago += "Cliente {br} {br}";
                ticketTarjetaPago += "POR ESTE PAGARE ME OBLIGO INCONDICIONALMENTE A PAGAR A LA ORDEN DEL BANCO EMISOR EL IMPORTE TOTAL DE ESTE TITULO EN LOS TERMINOS DE CONTRATO SUSCRITO PARA EL USO DE ESTA TARJETA DE CREDITO. EN EL CASO DE OPERACIONES CON TARJETA DE DEBITO, EXPRESAMENTE RECONOZCO Y ACEPTO QUE ESTE RECIBO ES EL COMPROBANTE DE LA OPERACION REALIZADA, MISMA QUE CONSIGNA EN EL PRESENTE PAGARE Y TENDRA PLENO VALOR PROBATORIO Y FUERZA LEGAL, EN VIRTUD DE LO QUE FIRME PERSONALMENTE Y/O DIGITE MI NUMERO DE IDENTIFICACION PERSONAL COMO FIRMA ELECTRONICA, EL CUAL ES EXCLUSIVO DE MI RESPONSABILIDAD MANIFESTANDO PLENA CONFORMIDAD AL RESPECTO. EL PRESENTE PAGARE ES NEGOCIABLE UNICAMENTE CON INSTITUCIONES BANCARIAS.";
                ticketTarjetaPago += "{br}";

                var functionPrint = function () {
                    DatecsPrinter.feedPaper(200)
                        .then(function (success) {//Abre cajón de dinero
                            if (printer.name == "Printer001") {
                                return DatecsPrinter.writeHex('1B700032FA');
                            } else {
                                return null;
                            }
                        })
                        .then(function (success) {
                            return DatecsPrinter.printText(
                                ticketTarjetaPago
                            );
                        })
                        .then(function (success) {
                            return DatecsPrinter.feedPaper(200);
                        })
                        .then(function () {
                            deferred.resolve("OK");
                        })
                        .catch(function (error) {
                            console.error("No fue posible conectar la impresora.");
                            deferred.reject("No fue posible conectar la impresora: " + error);
                        });
                };

                DatecsPrinter.getStatus()
                    .then(function (status) {
                        console.log('Estatus impresora: ' + status);
                        return DatecsPrinter.listBluetoothDevices();
                    })
                    .then(function (addresses) {
                        functionPrint();
                    })
                    .catch(function (error) {
                        console.error("Impresora no conectada, se intenta iniciar conexion.");
                        DatecsPrinter.listBluetoothDevices()
                            .then(function (addresses) {
                                for (var cont = 0; addresses.length; cont++) {
                                    var device = addresses[cont];
                                    if (device.address == printer.macAddress) {
                                        return DatecsPrinter.connect(device);
                                    }
                                }
                            })
                            .then(function () {
                                functionPrint();
                            })
                            .catch(function (error) {
                                console.error("No fue posible conectar la impresora: " + error);
                            });
                    });

                return deferred.promise;
            },
            imprimirVoucherQpaySmartPOS: function (ticketInfo, nombreMacario, transaccionQpay, montoQPS, firmaFlag) {
                var deferred = $q.defer();
                $rootScope.permisosStorageTPVRoja().then(
                    function(){
                        var ticketTarjetaPago = "";
        
                        ticketTarjetaPago += "{center}";
                        ticketTarjetaPago += "BANORTE\n";
                        ticketTarjetaPago += ticketInfo.Afiliacion + "\n";
                        ticketTarjetaPago += "VENTA\n";
                        ticketTarjetaPago += ticketInfo.NombreAfiliacion + "\n";
        
                        ticketTarjetaPago += "Compra realizada en :\n";
                        ticketTarjetaPago += nombreMacario + "\n";
                        if (infoService.ubicacion && infoService.ubicacion.estado) {
                            ticketTarjetaPago += $rootScope.removeAccents(infoService.ubicacion.calle) + " No. " + $rootScope.removeAccents(infoService.ubicacion.numero) + "\n";
                            ticketTarjetaPago += "Col. " + $rootScope.removeAccents(infoService.ubicacion.colonia) + "\n";
                            ticketTarjetaPago += $rootScope.removeAccents(infoService.ubicacion.ciudad) + " " + $rootScope.removeAccents(infoService.ubicacion.estado) + "\n";
                            ticketTarjetaPago += "C.P.: " + $rootScope.removeAccents(infoService.ubicacion.cp) + "\n";
                        } else {
                            ticketTarjetaPago += "Laguna de Terminos 221 L04\n";
                            ticketTarjetaPago += "Col. Granada\n";
                            ticketTarjetaPago += "Miguel Hidalgo CDMX\n";
                            ticketTarjetaPago += "C.P.: 11520\n";
                        }
        
                        ticketTarjetaPago += ticketInfo.FechaTransaccion + " " + ticketInfo.HoraTransaccion + "\n \n";
        
                        ticketTarjetaPago += "APROBADA " + ticketInfo.CodigoAprobacion + "\n";
                        ticketTarjetaPago += ticketInfo.MarcaTarjeta + "/" + ticketInfo.TipoTarjeta + "/" + ticketInfo.BancoEmisor + "\n";
                        ticketTarjetaPago += "{left}";
                        ticketTarjetaPago += "No. Tarjeta: ************" + ticketInfo.DigitosTarjeta + "\n";
                        ticketTarjetaPago += "Vigencia: " + ticketInfo.Vigencia + "\n";
                        ticketTarjetaPago += "Importe: " + ticketInfo.Monto + "\n \n";
        
                        ticketTarjetaPago += "TERMINAL ID: " + ticketInfo.TerminalID + "\n";
                        ticketTarjetaPago += "NO. DE CONTROL: " + ticketInfo.NumeroControl + "\n";
                        ticketTarjetaPago += "Referencia: " + ticketInfo.Referencia + "\n \n";
        
                        if (ticketInfo.AID != "") {
                            if (ticketInfo.AMEX != "NO") {
                                ticketTarjetaPago += "ARQC: " + ticketInfo.ARQC + "\n";
                            }
                            ticketTarjetaPago += "AID: " + ticketInfo.AID + "\n";
                            ticketTarjetaPago += "TVR: " + ticketInfo.TVR + "\n";
                            ticketTarjetaPago += "TSI: " + ticketInfo.TSI + "\n";
                            ticketTarjetaPago += "APN: " + ticketInfo.APN + "\n \n \n";
                        }
        
                        if (firmaFlag) {
                            if (transaccionQpay.CVM != 'AUTORIZADO_MEDIANTE_FIRMA_ELECTRONICA') {
                                if (parseFloat(ticketInfo.Monto) > montoQPS) {
                                    ticketTarjetaPago += "\n \nFirma___________________________\n";
                                } else {
                                    ticketTarjetaPago += "AUTORIZADO SIN FIRMA\n";
                                }
                            } else {
                                ticketTarjetaPago += "AUTORIZADO MEDIANTE FIRMA\n";
                                ticketTarjetaPago += "ELECTRONICA\n";
                            }
                        } else {
                            ticketTarjetaPago += "{center}";
                            ticketTarjetaPago += "- COPIA CLIENTE -\n \n";
                        }
                        ticketTarjetaPago += "{center}";
                        ticketTarjetaPago += "Cliente \n \n";
                        var ticketTarjetaPago2 = "POR ESTE PAGARE ME OBLIGO INCONDICIONALMENTE A PAGAR A LA ORDEN DEL BANCO EMISOR EL IMPORTE TOTAL DE ESTE TITULO EN LOS TERMINOS DE CONTRATO SUSCRITO PARA EL USO DE ESTA TARJETA DE CREDITO. EN EL CASO DE OPERACIONES CON TARJETA DE DEBITO, EXPRESAMENTE RECONOZCO Y ACEPTO QUE ESTE RECIBO ES EL COMPROBANTE DE LA OPERACION REALIZADA, MISMA QUE CONSIGNA EN EL PRESENTE PAGARE Y TENDRA PLENO VALOR PROBATORIO Y FUERZA LEGAL, EN VIRTUD DE LO QUE FIRME PERSONALMENTE Y/O DIGITE MI NUMERO DE IDENTIFICACION PERSONAL COMO FIRMA ELECTRONICA, EL CUAL ES EXCLUSIVO DE MI RESPONSABILIDAD MANIFESTANDO PLENA CONFORMIDAD AL RESPECTO. EL PRESENTE PAGARE ES NEGOCIABLE UNICAMENTE CON INSTITUCIONES BANCARIAS.";
                        ticketTarjetaPago2 += "\n";
        
                        Plugin_POS.imprimirStr(ticketTarjetaPago.split("\n"), function(){
                                    //Imprimir terminos y condiciones pago QPay
                                    Plugin_POS.imprimirStr(ticketTarjetaPago2, deferred.resolve, deferred.reject);
                        }, deferred.reject);
                    }
                    ).catch(function (error) {
                        deferred.reject("Sin permisos de escritura, agregue permisos de ajustes de la aplicación");
                });

                return deferred.promise;
            },
            imprimirTicketTPVqpay: function (fecha, id, nombreMacario, ventaParaImprimir, ticketVenta, ticketInfo, infoTicketQpay, ofertas) {
                var deferred = $q.defer();
                if ($rootScope.isTPV) {
                    var arregloParaImprimir = [];
                    var fechaHora = fecha.split(" ");
                    var hora = fechaHora[1].split(".")[0];
                    var subtotalTicket = 0;
                    arregloParaImprimir.push("Align_Center");
                    arregloParaImprimir.push("ULTIMATE MOBILE SOLUTIONS SAPI DE CV.\n");
                    arregloParaImprimir.push("Viveros de la Colina 152,  Col. Viveros de la Loma Tlalnepantla de Baz, C.P. 54080, Estado de México.\n\n");

                    arregloParaImprimir.push("\n\n");
                    arregloParaImprimir.push("Align_Center");
                    arregloParaImprimir.push(nombreMacario + "\n\n");
                    arregloParaImprimir.push("Align_Left");
                    arregloParaImprimir.push("Venta: " + id + "\n");
                    arregloParaImprimir.push("Align_Left");
                    arregloParaImprimir.push(fechaHora[0] + "              " + hora + "\n\n");
                    arregloParaImprimir.push("Align_Left");
                    arregloParaImprimir.push("Cant.    Uni.   Pre.Uni. Importe\n");
                    arregloParaImprimir.push("Align_Left");

                    for (var i = 0; i < ventaParaImprimir.length; i++) {
                        var importe = 0;
                        if (ventaParaImprimir[i].isAgranel) {
                            var pza = (ventaParaImprimir[i].infoGranel[0].numProdExistencia / parseFloat(ventaParaImprimir[i].infoGranel[0].quantityGranel).toFixed(3));
                            var impt = parseFloat(ventaParaImprimir[i].precioVenta).toFixed(2) / pza;
                            importe = (pza * impt);
                            arregloParaImprimir.push(ventaParaImprimir[i].nombre.substring(0, 30) + "\n");
                            arregloParaImprimir.push("   " + pza + "     " + "PZA" + "    " + impt.toFixed(2) + "    " + parseFloat(ventaParaImprimir[i].precioVenta).toFixed(2) + "\n");
                        } else {
                            importe = (ventaParaImprimir[i].precioVenta * ventaParaImprimir[i].numProdExistencia);

                            arregloParaImprimir.push(ventaParaImprimir[i].nombre.substring(0, 30) + "\n");
                            arregloParaImprimir.push("   " + ventaParaImprimir[i].numProdExistencia + "     " +
                                "PZA" + "    " +
                                parseFloat(ventaParaImprimir[i].precioVenta).toFixed(2) + "    " +
                                parseFloat(importe).toFixed(2) + "\n");
                        }

                        subtotalTicket += importe;
                    }

                    $.each(ofertas, function (index, value) {
                        arregloParaImprimir.push("Align_Left");
                        arregloParaImprimir.push(value.offerDescription + "\n");
                        arregloParaImprimir.push("Align_Right");
                        arregloParaImprimir.push("-" + value.totalDiscount + "\n");
                    });

                    var usuarioTicket = (infoService.usuarioCajero) ? infoService.usuarioCajero : "Administrador";
                    arregloParaImprimir.push("Align_Right");
                    arregloParaImprimir.push("\n");
                    arregloParaImprimir.push("Transaccion: " + ticketInfo.DescripcionCodigo + "\n");
                    arregloParaImprimir.push("Folio: " + ticketInfo.objTDC.AID + "\n");
                    arregloParaImprimir.push("Fecha: " + ticketInfo.objTDC.FechaTransaccion + "\n");
                    arregloParaImprimir.push("Hora: " + ticketInfo.objTDC.HoraTransaccion + "\n");
                    arregloParaImprimir.push("N. Transaccion: " + ticketInfo.objTDC.NumeroTransaccion + "\n");
                    arregloParaImprimir.push("C. autorizacion: " + ticketInfo.objTDC.CodigoAprobacion + "\n");
                    arregloParaImprimir.push("==============\n");
                    arregloParaImprimir.push("Subtotal: $" + subtotalTicket.toFixed(2) + "\n");
                    arregloParaImprimir.push("Total: $" + infoTicketQpay.total + "\n");
                    arregloParaImprimir.push("Align_Center");
                    arregloParaImprimir.push("Atendido por: " + usuarioTicket + "\n");
                    arregloParaImprimir.push("Tipo de Pago: " + ticketVenta.tipoPago + "\n\n\n");

                    arregloParaImprimir.push("Gracias por su compra\n");

                    PluginPuertosTPV.imprimir(arregloParaImprimir);
                    deferred.resolve("OK");
                } else {
                    deferred.reject("No es una TPV Naranja.");
                }
                return deferred.promise;
            },
            imprimirTicketBluetoothQpay: function (fecha, id, nombreMacario, ventaParaImprimir, ticketVenta, ticketInfo, infoTicketQpay, ofertas) {
                var deferred = $q.defer();
                var arregloParaImprimir = "";
                var fechaHora = fecha.split(" ");
                var hora = fechaHora[1].split(".")[0];
                var subtotalTicket = 0;
                arregloParaImprimir += "{center}";
                arregloParaImprimir += "ULTIMATE MOBILE SOLUTIONS SAPI DE CV.{br}";
                arregloParaImprimir += "Viveros de la Colina 152,  Col. Viveros de la Loma Tlalnepantla de Baz, C.P. 54080, Estado de México.{br} {br}";

                arregloParaImprimir += "{br} {br}";
                arregloParaImprimir += "{center}";
                arregloParaImprimir += nombreMacario + "{br} {br}";
                arregloParaImprimir += "{left}";
                arregloParaImprimir += "Venta: " + id + "{br}";
                arregloParaImprimir += "{left}";
                arregloParaImprimir += fechaHora[0] + "              " + hora + "{br} {br}";
                arregloParaImprimir += "{left}";
                arregloParaImprimir += "Cant.    Uni.   Pre.Uni. Importe{br}";
                arregloParaImprimir += "{left}";


                for (var i = 0; i < ventaParaImprimir.length; i++) {
                    var importe = 0;
                    if (ventaParaImprimir[i].isAgranel) {
                        var pza = (ventaParaImprimir[i].infoGranel[0].numProdExistencia / parseFloat(ventaParaImprimir[i].infoGranel[0].quantityGranel).toFixed(3));
                        var impt = parseFloat(ventaParaImprimir[i].precioVenta).toFixed(2) / pza;
                        importe = (pza * impt);
                        arregloParaImprimir += ventaParaImprimir[i].nombre.substring(0, 30) + "{br}";
                        arregloParaImprimir += "   " + pza + "     " + "PZA" + "    " + impt.toFixed(2) + "    " + parseFloat(ventaParaImprimir[i].precioVenta).toFixed(2) + "{br}";
                    } else {
                        importe = (ventaParaImprimir[i].precioVenta * ventaParaImprimir[i].numProdExistencia);

                        arregloParaImprimir += ventaParaImprimir[i].nombre.substring(0, 30) + "{br}";
                        arregloParaImprimir += "   " + ventaParaImprimir[i].numProdExistencia + "     " +
                            "PZA" + "    " +
                            parseFloat(ventaParaImprimir[i].precioVenta).toFixed(2) + "    " +
                            parseFloat(importe).toFixed(2) + "\n";
                    }

                    subtotalTicket += importe;
                }

                $.each(ofertas, function (index, value) {
                    arregloParaImprimir += "{left}";
                    arregloParaImprimir += value.offerDescription + "{br}";
                    arregloParaImprimir += "{left}";
                    arregloParaImprimir += "-" + value.totalDiscount + "{br}";
                });

                var usuarioTicket = (infoService.usuarioCajero) ? infoService.usuarioCajero : "Administrador";
                arregloParaImprimir += "{left}";
                arregloParaImprimir += "{br}";
                arregloParaImprimir += "Transaccion: " + ticketInfo.DescripcionCodigo + "{br}";
                arregloParaImprimir += "Folio: " + ticketInfo.objTDC.AID + "{br}";
                arregloParaImprimir += "Fecha: " + ticketInfo.objTDC.FechaTransaccion + "{br}";
                arregloParaImprimir += "Hora: " + ticketInfo.objTDC.HoraTransaccion + "{br}";
                arregloParaImprimir += "N. Transaccion: " + ticketInfo.objTDC.NumeroTransaccion + "{br}";
                arregloParaImprimir += "C. autorizacion: " + ticketInfo.objTDC.CodigoAprobacion + "{br}";
                arregloParaImprimir += "=============={br}";
                arregloParaImprimir += "Subtotal: $" + subtotalTicket.toFixed(2) + "{br}";
                arregloParaImprimir += "Total: $" + infoTicketQpay.total + "{br}";
                arregloParaImprimir += "{center}";
                arregloParaImprimir += "Atendido por: " + usuarioTicket + "{br}";
                arregloParaImprimir += "Tipo de Pago: " + ticketVenta.tipoPago + "{br} {br} {br}";

                arregloParaImprimir += "Gracias por su compra{br}";

                var functionPrint = function () {
                    DatecsPrinter.feedPaper(200)
                        .then(function (success) {
                            return DatecsPrinter.printText(
                                arregloParaImprimir
                            );
                        })
                        .then(function (success) {
                            return DatecsPrinter.feedPaper(200);
                        })
                        .then(function () {
                            deferred.resolve("OK");
                        })
                        .catch(function (error) {
                            console.error("No fue posible conectar la impresora.");
                            deferred.reject("No fue posible conectar la impresora: " + error);
                        });
                };

                DatecsPrinter.getStatus()
                    .then(function (status) {
                        console.log('Estatus impresora: ' + status);
                        return DatecsPrinter.listBluetoothDevices();
                    })
                    .then(function (addresses) {
                        functionPrint();
                    })
                    .catch(function (error) {
                        console.error("Impresora no conectada, se intenta iniciar conexion.");
                        DatecsPrinter.listBluetoothDevices()
                            .then(function (addresses) {
                                for (var cont = 0; addresses.length; cont++) {
                                    var device = addresses[cont];
                                    if (device.address == printer.macAddress) {
                                        return DatecsPrinter.connect(device);
                                    }
                                }
                            })
                            .then(function () {
                                functionPrint();
                            })
                            .catch(function (error) {
                                console.error("No fue posible conectar la impresora: " + error);
                                deferred.reject("No fue posible conectar la impresora: " + error);
                            });
                    });
                return deferred.promise;
            },
            imprimirTicketSmartPOSQpay: function (fecha, id, nombreMacario, ventaParaImprimir, ticketVenta, ticketInfo, infoTicketQpay, ofertas) {
                var deferred = $q.defer();
                $rootScope.permisosStorageTPVRoja().then(
                    function(){
                            var arregloParaImprimir = "";
                            var fechaHora = fecha.split(" ");
                            var hora = fechaHora[1].split(".")[0];
                            var subtotalTicket = 0;
                            arregloParaImprimir += "{center}";
                            arregloParaImprimir += "ULTIMATE MOBILE SOLUTIONS SAPI DE CV.\n";
                            arregloParaImprimir += "Viveros de la Colina 152,  Col. Viveros de la Loma Tlalnepantla de Baz, C.P. 54080, Estado de México.\n \n";

                            arregloParaImprimir += "\n \n";
                            arregloParaImprimir += "{center}";
                            arregloParaImprimir += nombreMacario + "\n \n";
                            arregloParaImprimir += "{left}";
                            arregloParaImprimir += "Venta: " + id + "\n";
                            arregloParaImprimir += "{left}";
                            arregloParaImprimir += fechaHora[0] + "              " + hora + "\n \n";
                            arregloParaImprimir += "{left}";
                            arregloParaImprimir += "Cant.    Uni.   Pre.Uni. Importe\n";
                            arregloParaImprimir += "{left}";


                            for (var i = 0; i < ventaParaImprimir.length; i++) {
                                var importe = 0;
                                if (ventaParaImprimir[i].isAgranel) {
                                    var pza = (ventaParaImprimir[i].infoGranel[0].numProdExistencia / parseFloat(ventaParaImprimir[i].infoGranel[0].quantityGranel).toFixed(3));
                                    var impt = parseFloat(ventaParaImprimir[i].precioVenta).toFixed(2) / pza;
                                    importe = (pza * impt);
                                    arregloParaImprimir += ventaParaImprimir[i].nombre.substring(0, 30) + "\n";
                                    arregloParaImprimir += "   " + pza + "     " + "PZA" + "    " + impt.toFixed(2) + "    " + parseFloat(ventaParaImprimir[i].precioVenta).toFixed(2) + "\n";
                                } else {
                                    importe = (ventaParaImprimir[i].precioVenta * ventaParaImprimir[i].numProdExistencia);

                                    arregloParaImprimir += ventaParaImprimir[i].nombre.substring(0, 30) + "\n";
                                    arregloParaImprimir += "   " + ventaParaImprimir[i].numProdExistencia + "     " +
                                        "PZA" + "    " +
                                        parseFloat(ventaParaImprimir[i].precioVenta).toFixed(2) + "    " +
                                        parseFloat(importe).toFixed(2) + "\n";
                                }

                                subtotalTicket += importe;
                            }

                            $.each(ofertas, function (index, value) {
                                arregloParaImprimir += "{left}";
                                arregloParaImprimir += value.offerDescription + "\n";
                                arregloParaImprimir += "{left}";
                                arregloParaImprimir += "-" + value.totalDiscount + "\n";
                            });

                            var usuarioTicket = (infoService.usuarioCajero) ? infoService.usuarioCajero : "Administrador";
                            arregloParaImprimir += "{left}";
                            arregloParaImprimir += "\n";
                            arregloParaImprimir += "Transaccion: " + ticketInfo.DescripcionCodigo + "\n";
                            arregloParaImprimir += "Folio: " + ticketInfo.objTDC.AID + "\n";
                            arregloParaImprimir += "Fecha: " + ticketInfo.objTDC.FechaTransaccion + "\n";
                            arregloParaImprimir += "Hora: " + ticketInfo.objTDC.HoraTransaccion + "\n";
                            arregloParaImprimir += "N. Transaccion: " + ticketInfo.objTDC.NumeroTransaccion + "\n";
                            arregloParaImprimir += "C. autorizacion: " + ticketInfo.objTDC.CodigoAprobacion + "\n";
                            arregloParaImprimir += "==============\n";
                            arregloParaImprimir += "Subtotal: $" + subtotalTicket.toFixed(2) + "\n";
                            arregloParaImprimir += "Total: $" + infoTicketQpay.total + "\n";
                            arregloParaImprimir += "{center}";
                            arregloParaImprimir += "Atendido por: " + usuarioTicket + "\n";
                            arregloParaImprimir += "Tipo de Pago: " + ticketVenta.tipoPago + "\n \n \n";

                            arregloParaImprimir += "Gracias por su compra\n";

                            Plugin_POS.imprimirStr(arregloParaImprimir, deferred.resolve, deferred.reject);
                    }
                    ).catch(function (error) {
                        deferred.reject("Sin permisos de escritura, agregue permisos de ajustes de la aplicación");
                });

                return deferred.promise;
            },
            imprimirTicketTPVTiempoAire: function (dataResponseTA, ProductTA, celular, idTienda, nombreTienda) {
                var deferred = $q.defer();
                var ticketTAData = [];
                ticketTAData.push("******RECARGA TIEMPO AIRE*******\n");
                ticketTAData.push("*******RECIBO DE EFECTIVO*******\n\n");

                ticketTAData.push("Align_Center");
                ticketTAData.push("Tienda: " + idTienda + " - " + nombreTienda + "\n\n");

                ticketTAData.push("Align_Left");
                ticketTAData.push(dataResponseTA.fecha + "\t \t \t");
                ticketTAData.push("Align_Right");
                ticketTAData.push(dataResponseTA.hora + "\n\n");
                ticketTAData.push("Align_Left");
                ticketTAData.push("No. Transaccion:\t \t \t");
                ticketTAData.push("Align_Right");
                ticketTAData.push(dataResponseTA.autService + "\n");
                ticketTAData.push("Align_Left");
                ticketTAData.push("Auth " + ProductTA.carrier + ":           ");
                ticketTAData.push("Align_Right");
                ticketTAData.push(dataResponseTA.autCarrier + "\n");                
                ticketTAData.push("Align_Left");
                ticketTAData.push("Celular:              ");
                ticketTAData.push("Align_Right");
                ticketTAData.push(celular + "\n\n");                
                ticketTAData.push("Align_Left");
                ticketTAData.push("TOTAL\t \t \t");
                ticketTAData.push("Align_Right");
                ticketTAData.push("$ " + dataResponseTA.total + "\n\n\n");
                
                ticketTAData.push("Align_Center");

                //Leyenda para contactar a carrier
                if(dataResponseTA.leyenda){
                    ticketTAData.push(dataResponseTA.leyenda + "\n\n\n");
                }

                ticketTAData.push("Atendido por: " + ((infoService.usuarioCajero) ? infoService.usuarioCajero : "Administrador") + "\n");
                ticketTAData.push("Gracias por su Compra\n\n");
                //Se quita la imagen de legal
                //ticketTAData.push("Print_Image_Assets:www/img/general/tickets_tpv/legal_recargas.png");

                PluginPuertosTPV.imprimir(ticketTAData);
                deferred.resolve("OK");
                return deferred.promise;
            },
            imprimirTicketBluetoothTiempoAire: function (dataResponseTA, ProductTA, celular, idTienda, nombreTienda) {
                var deferred = $q.defer();
                var ticketTAData = "";
                ticketTAData += "{b}******RECARGA TIEMPO AIRE*******{/b}{br}{br}";
                ticketTAData += "*******RECIBO DE EFECTIVO*******{br}{br}{br}";

                ticketTAData += "{center}";

                ticketTAData += "Tienda: " + idTienda + " - " + nombreTienda + "{br}{br}{br}";

                ticketTAData += "{left}";
                ticketTAData += dataResponseTA.fecha + "              " + dataResponseTA.hora + "{br}{br}{br}";

                ticketTAData += "No. Transaccion:    " + dataResponseTA.autService + "{br}{br}";
                ticketTAData += "{b}Auth " + ProductTA.carrier + ":         " + dataResponseTA.autCarrier + "{/b}{br}{br}";
                ticketTAData += "Celular:            " + celular + "{br}{br}{br}";

                ticketTAData += "{right}";
                ticketTAData += "{b}Total:     " + "$ " + parseFloat(dataResponseTA.total).toFixed(2) + "{/b}{br}{br}{br}";                
                
                ticketTAData += "{center}";

                //Leyenda para contactar a carrier
                if(dataResponseTA.leyenda){
                    ticketTAData += dataResponseTA.leyenda + "{br}{br}{br}";
                }

                ticketTAData += "Atendido por: " + ((infoService.usuarioCajero) ? infoService.usuarioCajero : "Administrador") + "{br}";
                ticketTAData += "Gracias por su Compra{br}{br}";

                var functionPrint = function () {
                    DatecsPrinter.feedPaper(100)
                        .then(function () {
                            if (printer.name == "Printer001") {//Abre cajón de dinero
                                return DatecsPrinter.writeHex('1B700032FA');
                            } else {
                                return null;
                            }
                        })
                        .then(function () {
                            return DatecsPrinter.printText(
                                ticketTAData
                            );
                        })
                        .then(function (success) {
                            return DatecsPrinter.feedPaper(200);
                        })
                        .then(function () {
                            deferred.resolve("OK");
                        })
                        .catch(function (error) {
                            console.error("No fue posible conectar la impresora.");
                            deferred.reject("No fue posible conectar la impresora: " + error);
                        });
                };

                DatecsPrinter.getStatus()
                    .then(function (status) {
                        console.log('Estatus impresora: ' + status);
                        return DatecsPrinter.listBluetoothDevices();
                    })
                    .then(function (addresses) {
                        functionPrint();
                    })
                    .catch(function (error) {
                        console.error("Impresora no conectada, se intenta iniciar conexion.");
                        DatecsPrinter.listBluetoothDevices()
                            .then(function (addresses) {
                                for (var cont = 0; addresses.length; cont++) {
                                    var device = addresses[cont];
                                    if (device.address == printer.macAddress) {
                                        return DatecsPrinter.connect(device);
                                    }
                                }
                            })
                            .then(function () {
                                functionPrint();
                            })
                            .catch(function (error) {
                                console.error("No fue posible conectar la impresora: " + error);
                            });
                    });
                return deferred.promise;
            },
            imprimirTicketSmartPOSTiempoAire: function (dataResponseTA, ProductTA, recargaTA, idTienda, nombreTienda) {
                var deferred = $q.defer();
                $rootScope.permisosStorageTPVRoja().then(
                    function(){
                            var ticketTAData = "";
                            ticketTAData += "{b}******RECARGA TIEMPO AIRE*******{/b}\n\n";
                            ticketTAData += "*******RECIBO DE EFECTIVO*******\n\n\n";

                            ticketTAData += "{center}";

                            ticketTAData += "Tienda: " + idTienda + " - " + nombreTienda + "\n\n\n";

                            ticketTAData += "{left}";
                            ticketTAData += dataResponseTA.fecha + "              " + dataResponseTA.hora + "\n\n\n";

                            ticketTAData += "No. Transaccion:    " + dataResponseTA.autService + "\n\n";
                            ticketTAData += "{b}Auth " + ProductTA.carrier + ":         " + dataResponseTA.autCarrier + "{/b}\n\n";
                            ticketTAData += "Celular:            " + recargaTA.phoneTA + "\n\n\n";

                            ticketTAData += "{right}";
                            ticketTAData += "{b}Total:     " + "$ " + parseFloat(dataResponseTA.total).toFixed(2) + "{/b}\n\n\n";                
                            
                            ticketTAData += "{center}";

                            //Leyenda para contactar a carrier
                            if(dataResponseTA.leyenda){
                                ticketTAData += dataResponseTA.leyenda + "\n\n\n";
                            }

                            ticketTAData += "Atendido por: " + ((infoService.usuarioCajero) ? infoService.usuarioCajero : "Administrador") + "\n";
                            ticketTAData += "Gracias por su Compra\n\n";

                            Plugin_POS.imprimirStr(ticketTAData, deferred.resolve, deferred.reject);
                    }
                    ).catch(function (error) {
                        deferred.reject("Sin permisos de escritura, agregue permisos de ajustes de la aplicación");
                });

                return deferred.promise;
            },
            imprimirTicketTPVPS: function (transactionData, serviceData, dataEnvio) {
                var ticketServiceData = [];
                ticketServiceData.push("*********PAGO SERVICIOS*********\n");
                ticketServiceData.push("*******RECIBO DE EFECTIVO*******\n\n");

                ticketServiceData.push($rootScope.getStringJustify(transactionData.fecha, transactionData.hora) + "\n\n");
                ticketServiceData.push($rootScope.getStringJustify("Cod. Aut:", transactionData.autCod + "") + "\n\n");
                ticketServiceData.push($rootScope.getStringJustify("Folio:", transactionData.folio + "") + "\n\n");

                ticketServiceData.push($rootScope.getStringJustify("Servicio:", serviceData.nombre) + "\n");
                ticketServiceData.push($rootScope.getStringJustify("Referencia:", serviceData.paymentService.Referencia) + "\n");
                ticketServiceData.push($rootScope.getStringJustify("Subtotal:", "$ " + parseFloat(transactionData.subtotal, 2)) + "\n");
                ticketServiceData.push($rootScope.getStringJustify("Comision:", "$ " + parseFloat(serviceData.paymentService.comision, 2)) + "\n");
                var total = parseFloat(serviceData.paymentService.comision) + parseFloat(transactionData.subtotal);
                ticketServiceData.push($rootScope.getStringJustify("Total:", "$ " + parseFloat(total, 2)) + "\n\n");

                ticketServiceData.push("********************************\n");
                $.each(dataEnvio.data, function (indexData, valuData) {
                    ticketServiceData.push($rootScope.getStringJustify(valuData.nombre + ":", valuData.valor + "") + "\n");
                });
                ticketServiceData.push("Align_Left");
                ticketServiceData.push(dataEnvio.condicion + "\n");
                ticketServiceData.push("********************************\n\n");

                ticketServiceData.push("Align_Center");
                ticketServiceData.push("Atendido por: " + ((infoService.usuarioCajero) ? infoService.usuarioCajero : "Administrador") + "\n");
                ticketServiceData.push("Gracias por su Compra\n\n");

                PluginPuertosTPV.imprimir(ticketServiceData);
            },
            imprimirTicketBluetoothPS: function (transactionData, serviceData, dataEnvio) {
                var deferred = $q.defer();
                var ticketServiceData = "";
                ticketServiceData += "*********PAGO SERVICIOS*********{br}";
                ticketServiceData += "*******RECIBO DE EFECTIVO*******{br} {br}";

                ticketServiceData += $rootScope.getStringJustify(transactionData.fecha, transactionData.hora) + "{br} {br}";
                ticketServiceData += $rootScope.getStringJustify("Cod. Aut:", transactionData.autCod + "") + "{br} {br}";
                ticketServiceData += $rootScope.getStringJustify("Folio:", transactionData.folio + "") + "{br} {br}";

                ticketServiceData += $rootScope.getStringJustify("Servicio:", serviceData.nombre) + "{br}";
                ticketServiceData += $rootScope.getStringJustify("Referencia:", serviceData.paymentService.Referencia) + "{br}";
                ticketServiceData += $rootScope.getStringJustify("Subtotal:", "$ " + parseFloat(transactionData.subtotal, 2)) + "{br}";
                ticketServiceData += $rootScope.getStringJustify("Comision:", "$ " + parseFloat(serviceData.paymentService.comision, 2)) + "{br}";
                var total = parseFloat(serviceData.paymentService.comision) + parseFloat(transactionData.subtotal);
                ticketServiceData += $rootScope.getStringJustify("Total:", "$ " + parseFloat(total, 2)) + "{br} {br}";

                ticketServiceData += "********************************{br}";
                $.each(dataEnvio.data, function (indexData, valuData) {
                    ticketServiceData += $rootScope.getStringJustify(valuData.nombre + ":", valuData.valor + "") + "{br}";
                });
                ticketServiceData += "{left}";
                ticketServiceData += dataEnvio.condicion + "{br}";
                ticketServiceData += "********************************{br} {br}";

                ticketServiceData += "{center}";
                ticketServiceData += "Atendido por: " + ((infoService.usuarioCajero) ? infoService.usuarioCajero : "Administrador") + "{br}";
                ticketServiceData += "Gracias por su Compra{br} {br}";

                var functionPrint = function () {
                    DatecsPrinter.feedPaper(200)
                        .then(function () {
                            return DatecsPrinter.printText(
                                ticketServiceData
                            );
                        })
                        .then(function (success) {
                            var imagen = new Image();
                            imagen.onload = function () {
                                var canvas = document.createElement('canvas');
                                canvas.height = 250;
                                canvas.width = 359;
                                var context = canvas.getContext('2d');
                                context.drawImage(imagen, 0, 0);
                                var imageData = canvas.toDataURL('image/jpeg').replace(/^data:image\/(png|jpg|jpeg);base64,/, ""); //remove mimetype
                                DatecsPrinter.printImage(imageData, canvas.width, canvas.height, 1);
                            };
                            imagen.src = "img/general/legal_recargas.png";
                            return DatecsPrinter.feedPaper(100);
                        })
                        .then(function (success) {
                            return DatecsPrinter.feedPaper(100);
                        })
                        .then(function () {
                            deferred.resolve("OK");
                        })
                        .catch(function (error) {
                            console.error("No fue posible conectar la impresora.");
                            deferred.reject("No fue posible conectar la impresora: " + error);
                        });
                };

                DatecsPrinter.getStatus()
                    .then(function (status) {
                        console.log('Estatus impresora: ' + status);
                        return DatecsPrinter.listBluetoothDevices();
                    })
                    .then(function (addresses) {
                        functionPrint();
                    })
                    .catch(function (error) {
                        console.error("Impresora no conectada, se intenta iniciar conexion.");
                        DatecsPrinter.listBluetoothDevices()
                            .then(function (addresses) {
                                for (var cont = 0; addresses.length; cont++) {
                                    var device = addresses[cont];
                                    if (device.address == printer.macAddress) {
                                        return DatecsPrinter.connect(device);
                                    }
                                }
                            })
                            .then(function () {
                                functionPrint();
                            })
                            .catch(function (error) {
                                console.error("No fue posible conectar la impresora: " + error);
                                deferred.reject("No fue posible conectar la impresora: " + error);
                            });
                    });

                return deferred.promise;
            },
            imprimirTicketSmartPOSPS: function (transactionData, serviceData, dataEnvio) {
                var deferred = $q.defer();
                $rootScope.permisosStorageTPVRoja().then(
                    function(){
                            var ticketServiceData = "";
                            ticketServiceData += "*********PAGO SERVICIOS*********\n";
                            ticketServiceData += "*******RECIBO DE EFECTIVO*******\n \n";

                            ticketServiceData += $rootScope.getStringJustify(transactionData.fecha, transactionData.hora) + "\n \n";
                            ticketServiceData += $rootScope.getStringJustify("Cod. Aut:", transactionData.autCod + "") + "\n \n";
                            ticketServiceData += $rootScope.getStringJustify("Folio:", transactionData.folio + "") + "\n \n";

                            ticketServiceData += $rootScope.getStringJustify("Servicio:", serviceData.nombre) + "\n";
                            ticketServiceData += $rootScope.getStringJustify("Referencia:", serviceData.paymentService.Referencia) + "\n";
                            ticketServiceData += $rootScope.getStringJustify("Subtotal:", "$ " + parseFloat(transactionData.subtotal, 2)) + "\n";
                            ticketServiceData += $rootScope.getStringJustify("Comision:", "$ " + parseFloat(serviceData.paymentService.comision, 2)) + "\n";
                            var total = parseFloat(serviceData.paymentService.comision) + parseFloat(transactionData.subtotal);
                            ticketServiceData += $rootScope.getStringJustify("Total:", "$ " + parseFloat(total, 2)) + "\n \n";

                            ticketServiceData += "********************************\n";
                            $.each(dataEnvio.data, function (indexData, valuData) {
                                ticketServiceData += $rootScope.getStringJustify(valuData.nombre + ":", valuData.valor + "") + "\n";
                            });
                            ticketServiceData += "{left}";
                            ticketServiceData += dataEnvio.condicion + "\n";
                            ticketServiceData += "********************************\n \n";

                            ticketServiceData += "{center}";
                            ticketServiceData += "Atendido por: " + ((infoService.usuarioCajero) ? infoService.usuarioCajero : "Administrador") + "\n";
                            ticketServiceData += "Gracias por su Compra\n \n";

                            Plugin_POS.imprimirStr(ticketServiceData, deferred.resolve, deferred.reject);
                    }
                    ).catch(function (error) {
                        deferred.reject("Sin permisos de escritura, agregue permisos de ajustes de la aplicación");
                });
                return deferred.promise;
            },
            imprimirTicketSmartPOSTE: function (transactionData, fecha, numeroTE) {
                var deferred = $q.defer();
                $rootScope.permisosStorageTPVRoja().then(
                    function(){
                            var ticketServiceData = "";
                            ticketServiceData += "*****TARJETAS ELECTRONICAS******\n";
                            ticketServiceData += "**********RECIBO DE TE**********\n \n";
                            
                            ticketServiceData += $rootScope.getStringJustify(fecha, transactionData.hora) + "\n \n";
                            ticketServiceData += $rootScope.getStringJustify("Cod. Aut:", transactionData.codAut + "") + "\n \n";
                            ticketServiceData += $rootScope.getStringJustify("Folio:", transactionData.folio + "") + "\n \n";
                            
                            ticketServiceData += $rootScope.getStringJustify("Servicio:", transactionData.descripcion) + "\n";
                            ticketServiceData += $rootScope.getStringJustify("Referencia:", numeroTE) + "\n";
                            
                            ticketServiceData += $rootScope.getStringJustify("Total:", "$ " + parseFloat(transactionData.total, 2)) + "\n \n";
                            
                            ticketServiceData += "********************************\n \n";
                            ticketServiceData += "Gracias por su Compra\n \n";


                            Plugin_POS.imprimirStr(ticketServiceData, deferred.resolve, deferred.reject);
                            // ticketServiceData += "{center}Atendido por: " + ((infoService.usuarioCajero) ? infoService.usuarioCajero : "Administrador") + "\n";
                    }
                    ).catch(function (error) {
                        deferred.reject("Sin permisos de escritura, agregue permisos de ajustes de la aplicación");
                });
                return deferred.promise;
            },
            imprimirTicketTPVTE: function (response, tarjeta, model_terjetaE) {
                var deferred = $q.defer();
                if ($rootScope.isTPV) {
                    var ticketTarjetaData = [];
                    ticketTarjetaData.push("***********PAGO TARJETA********\n");
                    ticketTarjetaData.push("*******RECIBO DE EFECTIVO*******\n\n");
                    ticketTarjetaData.push($rootScope.getStringJustify("Fecha:", response.Fecha + " " + response.Hora) + "\n\n");
                    ticketTarjetaData.push($rootScope.getStringJustify(String(tarjeta.te), " ") + "\n\n");
                    ticketTarjetaData.push($rootScope.getStringJustify("Celular: ", String(model_terjetaE.number) + "") + "\n\n");
                    ticketTarjetaData.push($rootScope.getStringJustify("Responsable del servicio: ", String(tarjeta.responsable)) + "\n\n");
                    ticketTarjetaData.push($rootScope.getStringJustify("Canje del codigo: ", String(tarjeta.canje)) + "\n\n");
                    ticketTarjetaData.push($rootScope.getStringJustify("Vigencia del codigo: ", String(tarjeta.vigencia)) + "\n\n");
                    ticketTarjetaData.push($rootScope.getStringJustify("", "Subtotal: $" + response.subTotal) + "\n");
                    ticketTarjetaData.push($rootScope.getStringJustify("", "Total: $" + response.Total) + "\n\n");
                    ticketTarjetaData.push("Align_Center");
                    ticketTarjetaData.push("Atendido por: " + ((infoService.usuarioCajero) ? infoService.usuarioCajero : "Administrador") + "\n");
                    ticketTarjetaData.push("Gracias por su Compra\n\n");
                    ticketTarjetaData.push("Align_Left");
                    ticketTarjetaData.push("Este es un distribuidor del medio de pago. Para soporte del servicio que desea adquirir, por favor contactar al emisor del producto en: \n\n");
                    ticketTarjetaData.push($rootScope.getStringJustify(tarjeta.correo, String(tarjeta.telefonoDistribuidorMx)) + "\n\n");
                    ticketTarjetaData.push("Print_Image_Assets:www/img/general/legal_recargas.png");

                    PluginPuertosTPV.imprimir(ticketTarjetaData);
                    deferred.resolve("OK");
                } else {
                    deferred.reject("No es una TPV Naranja.");
                }
                return deferred.promise;
            },
            imprimitTicketTPVCobroTarjeta: function (response) {
                var deferred = $q.defer();
                if ($rootScope.isTPV) {
                    var ticketTarjetaPago = [];
                    ticketTarjetaPago.push("Align_Center");
                    ticketTarjetaPago.push("ULTIMATE MOBILE SOLUTIONS SAPI DE CV.\n");
                    ticketTarjetaPago.push("Viveros de la Colina 152,  Col. Viveros de la Loma Tlalnepantla de Baz, C.P. 54080, Estado de México.\n\n");

                    ticketTarjetaPago.push("Align_Left");
                    ticketTarjetaPago.push($rootScope.getStringJustify(response.Fecha, response.Hora) + "\n\n");

                    ticketTarjetaPago.push("Align_Center");
                    ticketTarjetaPago.push(response.Mensaje + "\n");
                    ticketTarjetaPago.push("Align_Left");
                    ticketTarjetaPago.push($rootScope.getStringJustify("Tipo: ", "Venta") + "\n");
                    ticketTarjetaPago.push($rootScope.getStringJustify("Autorizacion: ", response.AuthCode + "") + "\n");
                    ticketTarjetaPago.push($rootScope.getStringJustify("Folio: ", response.Folio + "") + "\n");
                    ticketTarjetaPago.push($rootScope.getStringJustify("Monto: ", "$ " + response.Total) + "\n\n\n");

                    ticketTarjetaPago.push("Firma___________________________\n");
                    ticketTarjetaPago.push("Align_Center");
                    ticketTarjetaPago.push("Cliente \n\n");
                    ticketTarjetaPago.push("POR ESTE PAGARE ME OBLIGO INCONDICIONALMENTE A PAGAR  A LA ORDEN DEL BANCO O INSTITUCION FINANCIERA QUE OTORGA EL CREDITO DEL IMPORTE DE ESTE TITULO. ESTE PAGARE PRECEDE DEL CONTRATO DE APERTURA DEL CREDITO QUE EL BANCO O LA INSTITUCION FINANCIERA QUE OTORGA EL  CREDITO Y EL TARJETA-HAMBIENTE TIENEN CELEBRADO. PAGARE NEGOCIABLE UNICAMENTE EN INSTITUCIONES DE CREDITO.");
                    ticketTarjetaPago.push("\n");

                    PluginPuertosTPV.imprimir(ticketTarjetaPago);
                    deferred.resolve("OK");
                } else {
                    deferred.reject("No es una TPV Naranja.");
                }
                return deferred.promise;
            },
            imprimirReferenciaBancomerTPV: function (objRefeferencia) {
                if ($rootScope.isTPV) {
                    var arrImprimir = [];
                    if (objRefeferencia) {
                        arrImprimir.push("\n");
                        arrImprimir.push("Print_Image_Assets:" + objRefeferencia.urlLogo);//imagen dentro de proyecto

                        arrImprimir.push("\n");
                        arrImprimir.push("Align_Center");
                        arrImprimir.push("Referencia de Pago " + objRefeferencia.banco);
                        arrImprimir.push("\n\n");

                        arrImprimir.push("Align_Left");
                        arrImprimir.push("1.- ACUDE A CUALQUIER SUCURSAL:");
                        arrImprimir.push(objRefeferencia.sucursal);

                        arrImprimir.push("\n\n2.- MENCIONA AL CAJERO QUE REALIZARAS UN DEPOSITO A \n");
                        arrImprimir.push(objRefeferencia.descripcion);

                        arrImprimir.push("\n\n3.- ");
                        arrImprimir.push(objRefeferencia.formaPago);
                        arrImprimir.push(!objRefeferencia.codeBar ? "" : objRefeferencia.codeBar);
                        arrImprimir.push(!objRefeferencia.referenceCode ? "" : objRefeferencia.referenceCode);
                        arrImprimir.push("\n\n4.- ");
                        arrImprimir.push(objRefeferencia.altaPago);

                        arrImprimir.push("\n\n5.- HORARIO DE APLICACION VM: CADA 30 MINUTOS DE 8:00 A 19:00 HRS.");

                        arrImprimir.push("\n\n6.- CONSERVA TU COMPROBANTE.");

                        arrImprimir.push(objRefeferencia.banco == "Bancomer" ? "\n\nNOTA: REFERENCIA VALIDA PARA UN SOLO DEPOSITO SI QUIERES REALIZAR OTRO DEPOSITO IMPRIME OTRO TICKET." : "");
                        arrImprimir.push("\n\nPARA CUALQUIER DUDA FAVOR DE \nCOMUNICARSE AL 800 220 0202");

                        PluginPuertosTPV.imprimir(arrImprimir);
                    }
                }
            },
            imprimirTicketBluetoothMiNegocio: function (arrReimpresion, montoQPS) {
                var deferred = $q.defer();
                var reimpresionText = "";

                for (var j = 0; j < arrReimpresion.length; j++) {
                    if (j > 0) {//Separar tikets distintos
                        reimpresionText += "{br} {br}";
                    }
                    if (arrReimpresion[j].tipo == 3) {//Venta EFECTIVO
                        var arregloParaImprimir = "";
                        var fechaHora = arrReimpresion[j].fecha.split(" ");
                        var hora = fechaHora[1].split(".")[0];

                        var venta = angular.fromJson(arrReimpresion[j].data);
                        var ventaDetalle = angular.fromJson(arrReimpresion[j].dataTPV);
                        var ofertas = angular.fromJson(arrReimpresion[j].ofertas);
                        arregloParaImprimir += "{center}";
                        arregloParaImprimir += venta.tienda + "{br} {br}";
                        arregloParaImprimir += "{left}";
                        arregloParaImprimir += "Venta: " + venta.folioVenta + "{br}";
                        arregloParaImprimir += "{left}";
                        arregloParaImprimir += fechaHora[0] + "              " + hora + "{br} {br}";
                        arregloParaImprimir += "{left}";
                        arregloParaImprimir += "Cant.    Uni.   Pre.Uni. Importe{br}";
                        arregloParaImprimir += "{left}";
                        var subtotalTicket = 0;

                        for (var i = 0; i < venta.productos.length; i++) {
                            var importe = 0;
                            importe = (venta.productos[i].precioVenta * venta.productos[i].numProdExistencia);

                            arregloParaImprimir += venta.productos[i].descripcion.substring(0, 30) + "{br}";
                            arregloParaImprimir += "   " + (!venta.productos[i].cantidad ? 0 : venta.productos[i].cantidad) + "     " +
                                venta.productos[i].unidad + "    " +
                                venta.productos[i].precioUnitario + "    " +
                                venta.productos[i].importe + "{br}";

                            subtotalTicket += importe;

                        }
                        if (ofertas && ofertas.length > 0) {
                            $.each(ofertas, function (index, value) {
                                arregloParaImprimir += "{left}";
                                arregloParaImprimir += value.offerDescription + "{br}";
                                arregloParaImprimir += "{right}";
                                arregloParaImprimir += "-" + value.totalDiscount + "{br}";
                            });
                        }

                        arregloParaImprimir += "{right}";
                        arregloParaImprimir += "==============\n";
                        arregloParaImprimir += "Subtotal: $" + ventaDetalle.subtotal.toFixed(2) + "{br}";
                        arregloParaImprimir += "Total: $" + ventaDetalle.total + "{br}";
                        arregloParaImprimir += "Efectivo: $" + (!ventaDetalle.efectivo ? 0 : ventaDetalle.efectivo) + "{br}";
                        arregloParaImprimir += "Cambio: $" + (!ventaDetalle.cambio ? 0 : ventaDetalle.cambio) + "{br} {br} {br}";
                        arregloParaImprimir += "{center}";
                        arregloParaImprimir += "Atendido por: " + venta.vendedor + "{br}";
                        arregloParaImprimir += "Tipo de Pago: " + venta.tipoDePago + "{br}";

                        if (ventaDetalle.clienteFiado && venta.tipoDePago == "Fiado") {
                            arregloParaImprimir += "Cliente : " + ((ventaDetalle.clienteFiado.nombre ? ventaDetalle.clienteFiado.nombre : " ")
                                + " " + (ventaDetalle.clienteFiado.apMaterno ? ventaDetalle.clienteFiado.apMaterno : " ")
                                + " " + (ventaDetalle.clienteFiado.apPaterno ? ventaDetalle.clienteFiado.apPaterno : " ")).substring(0, 30) + "{br}";
                        }
                        arregloParaImprimir += "Gracias por su compra{br}";

                        reimpresionText += arregloParaImprimir;
                    } else if (arrReimpresion[j].tipo == 1) {//TICKET QPAY					
                        var venta = angular.fromJson(arrReimpresion[j].data);
                        var ticketTarjetaPago = "";

                        ticketTarjetaPago += "{center}";
                        ticketTarjetaPago += "BANORTE{br}";
                        ticketTarjetaPago += venta.afiliacion + "{br}";
                        ticketTarjetaPago += "VENTA{br}";
                        ticketTarjetaPago += venta.nombreAfiliacion + "{br}";

                        ticketTarjetaPago += "Compra realizada en :{br}";
                        ticketTarjetaPago += venta.tienda + "{br}";
                        if (infoService.ubicacion && infoService.ubicacion.estado) {
                            ticketTarjetaPago += $rootScope.removeAccents(infoService.ubicacion.calle) + " No. " + $rootScope.removeAccents(infoService.ubicacion.numero) + "{br}";
                            ticketTarjetaPago += "Col. " + $rootScope.removeAccents(infoService.ubicacion.colonia) + "{br}";
                            ticketTarjetaPago += $rootScope.removeAccents(infoService.ubicacion.ciudad) + " " + $rootScope.removeAccents(infoService.ubicacion.estado) + "{br}";
                            ticketTarjetaPago += "C.P.: " + $rootScope.removeAccents(infoService.ubicacion.cp) + "{br}";
                        } else {
                            ticketTarjetaPago += "Laguna de Terminos 221 L04{br}";
                            ticketTarjetaPago += "Col. Granada{br}";
                            ticketTarjetaPago += "Miguel Hidalgo CDMX{br}";
                            ticketTarjetaPago += "C.P.: 11520{br}";
                        }

                        ticketTarjetaPago += venta.fecha + " " + venta.hora + "{br} {br}";

                        ticketTarjetaPago += "APROBADA " + venta.autorizacion + "{br}";
                        ticketTarjetaPago += venta.marcaTarjeta + "/" + venta.tipoTarjeta + "/" + venta.banco + "{br}";
                        ticketTarjetaPago += "{left}";
                        ticketTarjetaPago += "No. Tarjeta: ************" + venta.digitosTarjeta + "{br}";
                        ticketTarjetaPago += "Vigencia: " + venta.vigencia + "{br}";
                        ticketTarjetaPago += "Importe: " + venta.total + "{br} {br}";

                        ticketTarjetaPago += "TERMINAL ID: " + venta.terminalID + "{br}";
                        ticketTarjetaPago += "NO. DE CONTROL: " + venta.numeroControl + "{br}";
                        ticketTarjetaPago += "Referencia: " + venta.referenciaAutorizador + "{br} {br}";

                        if (venta.aid != "") {
                            if (venta.arqc != "") {
                                ticketTarjetaPago += "ARQC: " + venta.arqc + "{br}";
                            }
                            ticketTarjetaPago += "AID: " + venta.aid + "{br}";
                            ticketTarjetaPago += "TVR: " + venta.tvr + "{br}";
                            ticketTarjetaPago += "TSI: " + venta.tsi + "{br}";
                            ticketTarjetaPago += "APN: " + venta.apn + "{br} {br} {br}";
                        }

                        if (!venta.firma) {
                            if (venta.cvm != 'AUTORIZADO_MEDIANTE_FIRMA_ELECTRONICA') {
                                if (parseFloat(venta.total) > montoQPS) {
                                    ticketTarjetaPago += "{br} {br}Firma___________________________{br}";
                                } else {
                                    ticketTarjetaPago += "AUTORIZADO SIN FIRMA{br}";
                                }
                            } else {
                                ticketTarjetaPago += "AUTORIZADO MEDIANTE FIRMA{br}";
                                ticketTarjetaPago += "ELECTRONICA{br}";
                            }
                        } else {
                            ticketTarjetaPago += "{center}";
                            ticketTarjetaPago += "- COPIA CLIENTE -{br} {br}";
                        }
                        ticketTarjetaPago += "{center}";
                        ticketTarjetaPago += "Cliente {br} {br}";
                        ticketTarjetaPago += "POR ESTE PAGARE ME OBLIGO INCONDICIONALMENTE A PAGAR A LA ORDEN DEL BANCO EMISOR EL IMPORTE TOTAL DE ESTE TITULO EN LOS TERMINOS DE CONTRATO SUSCRITO PARA EL USO DE ESTA TARJETA DE CREDITO. EN EL CASO DE OPERACIONES CON TARJETA DE DEBITO, EXPRESAMENTE RECONOZCO Y ACEPTO QUE ESTE RECIBO ES EL COMPROBANTE DE LA OPERACION REALIZADA, MISMA QUE CONSIGNA EN EL PRESENTE PAGARE Y TENDRA PLENO VALOR PROBATORIO Y FUERZA LEGAL, EN VIRTUD DE LO QUE FIRME PERSONALMENTE Y/O DIGITE MI NUMERO DE IDENTIFICACION PERSONAL COMO FIRMA ELECTRONICA, EL CUAL ES EXCLUSIVO DE MI RESPONSABILIDAD MANIFESTANDO PLENA CONFORMIDAD AL RESPECTO. EL PRESENTE PAGARE ES NEGOCIABLE UNICAMENTE CON INSTITUCIONES BANCARIAS.";
                        ticketTarjetaPago += "{br}";

                        reimpresionText += ticketTarjetaPago;
                    }
                }

                var functionPrint = function () {
                    DatecsPrinter.feedPaper(100)
                        .then(function () {
                            if (printer.name == "Printer001") {
                                return DatecsPrinter.writeHex('1B700032FA');
                            } else {
                                return DatecsPrinter.feedPaper(100);
                            }
                        })
                        .then(function (success) {
                            return DatecsPrinter.printText(
                                reimpresionText
                            );
                        })
                        .then(function (success) {
                            return DatecsPrinter.feedPaper(200);
                        })
                        .then(function () {
                            deferred.resolve("OK");
                        })
                        .catch(function (error) {
                            console.error("No fue posible conectar la impresora.");
                            deferred.reject("No fue posible conectar la impresora: " + error);
                        });
                }

                DatecsPrinter.getStatus()
                    .then(function (status) {
                        console.log('Estatus impresora: ' + status);
                        return DatecsPrinter.listBluetoothDevices();
                    })
                    .then(function (addresses) {
                        functionPrint();
                    })
                    .catch(function (error) {
                        console.error("Impresora no conectada, se intenta iniciar conexion.");
                        DatecsPrinter.listBluetoothDevices()
                            .then(function (addresses) {
                                for (var cont = 0; addresses.length; cont++) {
                                    var device = addresses[cont];
                                    if (device.address == printer.macAddress) {
                                        return DatecsPrinter.connect(device);
                                    }
                                }
                            })
                            .then(function () {
                                functionPrint();
                            })
                            .catch(function (error) {
                                console.error("No fue posible conectar la impresora: " + error);
                                deferred.reject("No fue posible conectar la impresora: " + error);
                            });
                    });

                return deferred.promise;
            },

            imprimirTicketSmartPOSMiNegocio: function (arrReimpresion, montoQPS) {
                var deferred = $q.defer();
                $rootScope.permisosStorageTPVRoja().then(
                    function(){
                            var reimpresionText = "";

                            for (var j = 0; j < arrReimpresion.length; j++) {
                                if (j > 0) {//Separar tikets distintos
                                    reimpresionText += "\n \n";
                                }
                                if (arrReimpresion[j].tipo == 3) {//Venta EFECTIVO
                                    var arregloParaImprimir = "";
                                    var fechaHora = arrReimpresion[j].fecha.split(" ");
                                    var hora = fechaHora[1].split(".")[0];

                                    var venta = angular.fromJson(arrReimpresion[j].data);
                                    var ventaDetalle = angular.fromJson(arrReimpresion[j].dataTPV);
                                    var ofertas = angular.fromJson(arrReimpresion[j].ofertas);
                                    arregloParaImprimir += "{center}";
                                    arregloParaImprimir += venta.tienda + "\n \n";
                                    arregloParaImprimir += "{left}";
                                    arregloParaImprimir += "Venta: " + venta.folioVenta + "\n";
                                    arregloParaImprimir += "{left}";
                                    arregloParaImprimir += fechaHora[0] + "              " + hora + "\n \n";
                                    arregloParaImprimir += "{left}";
                                    arregloParaImprimir += "Cant.    Uni.   Pre.Uni. Importe\n";
                                    arregloParaImprimir += "{left}";
                                    var subtotalTicket = 0;

                                    for (var i = 0; i < venta.productos.length; i++) {
                                        var importe = 0;
                                        importe = (venta.productos[i].precioVenta * venta.productos[i].numProdExistencia);

                                        arregloParaImprimir += venta.productos[i].descripcion.substring(0, 30) + "\n";
                                        arregloParaImprimir += "   " + (!venta.productos[i].cantidad ? 0 : venta.productos[i].cantidad) + "     " +
                                            venta.productos[i].unidad + "    " +
                                            venta.productos[i].precioUnitario + "    " +
                                            venta.productos[i].importe + "\n";

                                        subtotalTicket += importe;

                                    }
                                    if (ofertas && ofertas.length > 0) {
                                        $.each(ofertas, function (index, value) {
                                            arregloParaImprimir += "{left}";
                                            arregloParaImprimir += value.offerDescription + "\n";
                                            arregloParaImprimir += "{right}";
                                            arregloParaImprimir += "-" + value.totalDiscount + "\n";
                                        });
                                    }

                                    arregloParaImprimir += "{right}";
                                    arregloParaImprimir += "==============\n";
                                    arregloParaImprimir += "Subtotal: $" + ventaDetalle.subtotal.toFixed(2) + "\n";
                                    arregloParaImprimir += "Total: $" + ventaDetalle.total + "\n";
                                    arregloParaImprimir += "Efectivo: $" + (!ventaDetalle.efectivo ? 0 : ventaDetalle.efectivo) + "\n";
                                    arregloParaImprimir += "Cambio: $" + (!ventaDetalle.cambio ? 0 : ventaDetalle.cambio) + "\n \n \n";
                                    arregloParaImprimir += "{center}";
                                    arregloParaImprimir += "Atendido por: " + venta.vendedor + "\n";
                                    arregloParaImprimir += "Tipo de Pago: " + venta.tipoDePago + "\n";

                                    if (ventaDetalle.clienteFiado && venta.tipoDePago == "Fiado") {
                                        arregloParaImprimir += "Cliente : " + ((ventaDetalle.clienteFiado.nombre ? ventaDetalle.clienteFiado.nombre : " ")
                                            + " " + (ventaDetalle.clienteFiado.apMaterno ? ventaDetalle.clienteFiado.apMaterno : " ")
                                            + " " + (ventaDetalle.clienteFiado.apPaterno ? ventaDetalle.clienteFiado.apPaterno : " ")).substring(0, 30) + "\n";
                                    }
                                    arregloParaImprimir += "Gracias por su compra\n";

                                    reimpresionText += arregloParaImprimir;
                                } else if (arrReimpresion[j].tipo == 1) {//TICKET QPAY					
                                    var venta = angular.fromJson(arrReimpresion[j].data);
                                    var ticketTarjetaPago = "";

                                    ticketTarjetaPago += "{center}";
                                    ticketTarjetaPago += "BANORTE\n";
                                    ticketTarjetaPago += venta.afiliacion + "\n";
                                    ticketTarjetaPago += "VENTA\n";
                                    ticketTarjetaPago += venta.nombreAfiliacion + "\n";

                                    ticketTarjetaPago += "Compra realizada en :\n";
                                    ticketTarjetaPago += venta.tienda + "\n";
                                    if (infoService.ubicacion && infoService.ubicacion.estado) {
                                        ticketTarjetaPago += $rootScope.removeAccents(infoService.ubicacion.calle) + " No. " + $rootScope.removeAccents(infoService.ubicacion.numero) + "\n";
                                        ticketTarjetaPago += "Col. " + $rootScope.removeAccents(infoService.ubicacion.colonia) + "\n";
                                        ticketTarjetaPago += $rootScope.removeAccents(infoService.ubicacion.ciudad) + " " + $rootScope.removeAccents(infoService.ubicacion.estado) + "\n";
                                        ticketTarjetaPago += "C.P.: " + $rootScope.removeAccents(infoService.ubicacion.cp) + "\n";
                                    } else {
                                        ticketTarjetaPago += "Laguna de Terminos 221 L04\n";
                                        ticketTarjetaPago += "Col. Granada\n";
                                        ticketTarjetaPago += "Miguel Hidalgo CDMX\n";
                                        ticketTarjetaPago += "C.P.: 11520\n";
                                    }

                                    ticketTarjetaPago += venta.fecha + " " + venta.hora + "\n \n";

                                    ticketTarjetaPago += "APROBADA " + venta.autorizacion + "\n";
                                    ticketTarjetaPago += venta.marcaTarjeta + "/" + venta.tipoTarjeta + "/" + venta.banco + "\n";
                                    ticketTarjetaPago += "{left}";
                                    ticketTarjetaPago += "No. Tarjeta: ************" + venta.digitosTarjeta + "\n";
                                    ticketTarjetaPago += "Vigencia: " + venta.vigencia + "\n";
                                    ticketTarjetaPago += "Importe: " + venta.total + "\n \n";

                                    ticketTarjetaPago += "TERMINAL ID: " + venta.terminalID + "\n";
                                    ticketTarjetaPago += "NO. DE CONTROL: " + venta.numeroControl + "\n";
                                    ticketTarjetaPago += "Referencia: " + venta.referenciaAutorizador + "\n \n";

                                    if (venta.aid != "") {
                                        if (venta.arqc != "") {
                                            ticketTarjetaPago += "ARQC: " + venta.arqc + "\n";
                                        }
                                        ticketTarjetaPago += "AID: " + venta.aid + "\n";
                                        ticketTarjetaPago += "TVR: " + venta.tvr + "\n";
                                        ticketTarjetaPago += "TSI: " + venta.tsi + "\n";
                                        ticketTarjetaPago += "APN: " + venta.apn + "\n \n \n";
                                    }

                                    if (!venta.firma) {
                                        if (venta.cvm != 'AUTORIZADO_MEDIANTE_FIRMA_ELECTRONICA') {
                                            if (parseFloat(venta.total) > montoQPS) {
                                                ticketTarjetaPago += "\n \nFirma___________________________\n";
                                            } else {
                                                ticketTarjetaPago += "AUTORIZADO SIN FIRMA\n";
                                            }
                                        } else {
                                            ticketTarjetaPago += "AUTORIZADO MEDIANTE FIRMA\n";
                                            ticketTarjetaPago += "ELECTRONICA\n";
                                        }
                                    } else {
                                        ticketTarjetaPago += "{center}";
                                        ticketTarjetaPago += "- COPIA CLIENTE -\n \n";
                                    }
                                    ticketTarjetaPago += "{center}";
                                    ticketTarjetaPago += "Cliente \n \n";
                                    ticketTarjetaPago += "POR ESTE PAGARE ME OBLIGO INCONDICIONALMENTE A PAGAR A LA ORDEN DEL BANCO EMISOR EL IMPORTE TOTAL DE ESTE TITULO EN LOS TERMINOS DE CONTRATO SUSCRITO PARA EL USO DE ESTA TARJETA DE CREDITO. EN EL CASO DE OPERACIONES CON TARJETA DE DEBITO, EXPRESAMENTE RECONOZCO Y ACEPTO QUE ESTE RECIBO ES EL COMPROBANTE DE LA OPERACION REALIZADA, MISMA QUE CONSIGNA EN EL PRESENTE PAGARE Y TENDRA PLENO VALOR PROBATORIO Y FUERZA LEGAL, EN VIRTUD DE LO QUE FIRME PERSONALMENTE Y/O DIGITE MI NUMERO DE IDENTIFICACION PERSONAL COMO FIRMA ELECTRONICA, EL CUAL ES EXCLUSIVO DE MI RESPONSABILIDAD MANIFESTANDO PLENA CONFORMIDAD AL RESPECTO. EL PRESENTE PAGARE ES NEGOCIABLE UNICAMENTE CON INSTITUCIONES BANCARIAS.";
                                    ticketTarjetaPago += "\n";

                                    reimpresionText += ticketTarjetaPago;
                                }
                            }

                            Plugin_POS.imprimirStr(reimpresionText, deferred.resolve, deferred.reject);
                    }
                    ).catch(function (error) {
                        deferred.reject("Sin permisos de escritura, agregue permisos de ajustes de la aplicación");
                });

                return deferred.promise;
            },

            imprimirCorteBluetooth: function (corteCajaImpirmir, nombreMacario, idTienda, valorDineroEnCajaAux, corteMostradoAux, arrayLectores) {
                var deferred = $q.defer();
                var lista = "";
                if (corteCajaImpirmir != null) {
                    lista += "{br} {br}";
                    lista += "{center}";
                    lista += "CORTE DE CAJA {br}";
                    lista += nombreMacario + "{br}";
                    lista += "Id tienda: " + idTienda + "{br}";
                    lista += "{br} {br} {br}";
                    lista += "{left}";
                    lista += "DEL " + (corteCajaImpirmir.fechaInicio == null ? corteCajaImpirmir.fechaFin : corteCajaImpirmir.fechaInicio) + "{br}AL " + (corteCajaImpirmir.fechaFin == null ? new Date() : corteCajaImpirmir.fechaFin) + "{br}";//0
                    lista += "{right}";
                    lista += "{br}Ganancias: $ " + $filter('number')(corteCajaImpirmir.ganancia, 2) + "{br}"; //1
                    lista += "{center}";
                    lista += "{br}** V E N T A S **{br}";
                    lista += "{right}";
                    lista += "{br}Total de Ventas: $ " + corteCajaImpirmir.categoria[0].total + "{br}"; //2
                    // efectivoClientes , tarjetaCreditoClientes , fiadoClientes
                    lista += "{br}Efectivo: $ " + corteCajaImpirmir.categoria[0].detalle[0].total; //3

                    lista += "{br}Ventas con tarjeta";// + corteCajaImpirmir.categoria[0].detalle[1].total; //5

                    if(typeof corteMostradoAux['Ventas Totales'] != "undefined"){
                        for (let index = 0; index < arrayLectores.length; index++) {
                            var lector = arrayLectores[index];
                            if(lector.id == 1 && corteMostradoAux["Ventas Totales"].detalle["Con tarjeta"]){
                                lista += "{br}"+lector.nombre +": $ " + corteCajaImpirmir.categoria[0].detalle[1].total; //5
                            }else if(corteMostradoAux['Ventas Totales'].detalle["TjExt-"+lector.id]){
                                lista += "{br}"+lector.nombre +": $ " + corteMostradoAux['Ventas Totales'].detalle["TjExt-"+lector.id]; //5
                            }
                        }
                    }


                    // lista += "{br}Con Tarjeta: $ " + corteCajaImpirmir.categoria[0].detalle[1].total; //5
                    lista += "{br}Fiado: $ " + corteCajaImpirmir.categoria[0].detalle[2].total; //9
                    lista += "{br}Devoluciones: $ " + corteCajaImpirmir.categoria[0].detalle[3].total + "{br}"; //11

                    lista += "{br}** CLIENTES ATENDIDOS **{br}";

                    lista += "{br}No. Ventas Efectivo: " + (typeof corteMostradoAux['No. Totales'].detalle["No. Ventas Efectivo"] == "undefined" ? 0 : corteMostradoAux['No. Totales'].detalle["No. Ventas Efectivo"]); //3
                    
                    if(typeof corteMostradoAux['No. Totales'] != "undefined"){
                        lista += "{br}No. Ventas con tarjeta:"; //3
                        for (let index = 0; index < arrayLectores.length; index++) {
                            var lector = arrayLectores[index];
                            if(lector.id == 1 && corteMostradoAux["No. Totales"].detalle["No. Ventas Tarjeta"]){
                                lista += "{br} " + lector.nombre+": "+(typeof corteMostradoAux["No. Totales"].detalle["No. Ventas Tarjeta"]=="undefined"?0:corteMostradoAux["No. Totales"].detalle["No. Ventas Tarjeta"]);
                            }else if(corteMostradoAux['No. Totales'].detalle["TjExt-"+lector.id]){
                                lista += "{br} " + lector.nombre+": "+corteMostradoAux['No. Totales'].detalle["TjExt-"+lector.id];
                            }
                        }
                    }

                    lista += "{br}";
                    lista += "{center}";
                    lista += "{br}** C A J A **{br}"; //17
                    lista += "{br}";
                    lista += "{right}";
                    lista += "Dinero en Caja: $ " + valorDineroEnCajaAux + "\n"; //12 19
                    lista += "{br}Fondo: $ " + corteCajaImpirmir.categoria[3].detalle[0].total; //13 20
                    lista += "{br}Ventas: $ " + corteCajaImpirmir.categoria[0].detalle[0].total;
                    lista += "{br}Tiempo Aire: $ " + corteCajaImpirmir.categoria[3].detalle[3].total; //16
                    lista += "{br}Pago de Servicios: $ " + corteCajaImpirmir.categoria[3].detalle[4].total; //17
                    lista += "{br}Tarjetas Virtuales: $ " + ((!corteMostradoAux["Dinero en Caja"].detalle["Tarjetas Virtuales"]) ? "0" : corteMostradoAux["Dinero en Caja"].detalle["Tarjetas Virtuales"]); //corteCajaImpirmir.categoria[3].detalle[5].total
                    lista += "{br}Entradas: $ " + corteCajaImpirmir.categoria[3].detalle[6].total; //19
                    lista += "{br}Salidas: $ " + corteCajaImpirmir.categoria[3].detalle[7].total; //20
                    lista += "{br}Proveedores: $ " + ((!corteMostradoAux["Dinero en Caja"].detalle["Pago a Proveedor"]) ? "0" : corteMostradoAux["Dinero en Caja"].detalle["Pago a Proveedor"]); //corteCajaImpirmir.categoria[3].detalle[9].total
                    lista += "{br}Devoluciones: "; //22
                    lista += "{br} Efectivo: $ " + corteCajaImpirmir.categoria[3].detalle[10].total; //22
                    lista += "{br} Fiado: $ " + corteCajaImpirmir.categoria[3].detalle[11].total; //22
                    lista += "{br}***";
                    lista += "{center}";

                    lista += "{br} {br}V " + versionApp;

                    var functionPrint = function () {
                        DatecsPrinter.feedPaper(100)
                            .then(function () {
                                if (printer.name == "Printer001") {
                                    return DatecsPrinter.writeHex('1B700032FA');
                                } else {
                                    return DatecsPrinter.feedPaper(100);
                                }
                            })
                            .then(function (success) {
                                return DatecsPrinter.printText(
                                    lista
                                );
                            })
                            .then(function (success) {
                                return DatecsPrinter.feedPaper(200);
                            })
                            .then(function () {
                                deferred.resolve("OK");
                            })
                            .catch(function (error) {
                                console.error("No fue posible conectar la impresora.");
                                deferred.reject("No fue posible conectar la impresora: " + error);
                            });
                    };

                    DatecsPrinter.getStatus()
                        .then(function (status) {
                            console.log('Estatus impresora: ' + status);
                            return DatecsPrinter.listBluetoothDevices();
                        })
                        .then(function (addresses) {
                            functionPrint();
                        })
                        .catch(function (error) {
                            console.error("Impresora no conectada, se intenta iniciar conexion.");
                            DatecsPrinter.listBluetoothDevices()
                                .then(function (addresses) {
                                    for (var cont = 0; addresses.length; cont++) {
                                        var device = addresses[cont];
                                        if (device.address == printer.macAddress) {
                                            return DatecsPrinter.connect(device);
                                        }
                                    }
                                })
                                .then(function () {
                                    functionPrint();
                                })
                                .catch(function (eror) {
                                    console.error("No fue posible conectar la impresora: " + error);
                                    deferred.reject("No fue posible conectar la impresora: " + error);
                                });
                        });
                }
                return deferred.promise;
            },
            imprimirCorteSmartPOS: function (corteCajaImpirmir, nombreMacario, idTienda, valorDineroEnCajaAux, corteMostradoAux, arrayLectores) {
                var deferred = $q.defer();
                $rootScope.permisosStorageTPVRoja().then(
                    function(){
                            var lista = "";
                            if (corteCajaImpirmir != null) {
                                lista += "\n \n";
                                lista += "{center}";
                                lista += "CORTE DE CAJA \n";
                                lista += nombreMacario + "\n";
                                lista += "Id tienda: " + idTienda + "\n";
                                lista += "\n \n \n";
                                lista += "{left}";
                                lista += "DEL " + (corteCajaImpirmir.fechaInicio == null ? corteCajaImpirmir.fechaFin : corteCajaImpirmir.fechaInicio) + "\nAL " + (corteCajaImpirmir.fechaFin == null ? new Date() : corteCajaImpirmir.fechaFin) + "\n";//0
                                lista += "{right}";
                                lista += "\nGanancias: $ " + $filter('number')(corteCajaImpirmir.ganancia, 2) + "\n"; //1
                                lista += "{center}";
                                lista += "\n** V E N T A S **\n";
                                lista += "{right}";
                                lista += "\nTotal de Ventas: $ " + corteCajaImpirmir.categoria[0].total + "\n"; //2
                                // efectivoClientes , tarjetaCreditoClientes , fiadoClientes
                                lista += "\nEfectivo: $ " + corteCajaImpirmir.categoria[0].detalle[0].total; //3
                                lista += "\nVentas con tarjeta";// + corteCajaImpirmir.categoria[0].detalle[1].total; //5


                                if(typeof corteMostradoAux['Ventas Totales'] != "undefined"){
                                    for (let index = 0; index < arrayLectores.length; index++) {
                                        var lector = arrayLectores[index];
                                        if(lector.id == 1 && corteMostradoAux["Ventas Totales"].detalle["Con tarjeta"]){
                                            lista += "\n " +lector.nombre + ": $" + corteCajaImpirmir.categoria[0].detalle[1].total; //10
                                        }else if(corteMostradoAux['Ventas Totales'].detalle["TjExt-"+lector.id]){
                                            lista += "\n " +lector.nombre + ": $" + corteMostradoAux['Ventas Totales'].detalle["TjExt-"+lector.id]; //10
                                        }
                                    }
                                }



                                // lista += "\nCon Tarjeta: $ " + corteCajaImpirmir.categoria[0].detalle[1].total; //5
                                lista += "\nFiado: $ " + corteCajaImpirmir.categoria[0].detalle[2].total; //9
                                lista += "\nDevoluciones: $ " + corteCajaImpirmir.categoria[0].detalle[3].total + "\n"; //11

                                lista += "\n** CLIENTES ATENDIDOS **\n";

                                lista += "\nNo. Ventas Efectivo: " + (typeof corteMostradoAux['No. Totales'].detalle["No. Ventas Efectivo"] == "undefined" ? 0 : corteMostradoAux['No. Totales'].detalle["No. Ventas Efectivo"]); //3
                                
                                if(typeof corteMostradoAux['No. Totales'] != "undefined"){
                                    lista += "\nNo. Ventas con tarjeta:"; //3
                                    for (let index = 0; index < arrayLectores.length; index++) {
                                        var lector = arrayLectores[index];
                                        if(lector.id == 1 && corteMostradoAux["No. Totales"].detalle["No. Ventas Tarjeta"]){
                                            lista += "\n " + lector.nombre+": "+(typeof corteMostradoAux["No. Totales"].detalle["No. Ventas Tarjeta"]=="undefined"?0:corteMostradoAux["No. Totales"].detalle["No. Ventas Tarjeta"]);
                                        }else if(corteMostradoAux['No. Totales'].detalle["TjExt-"+lector.id]){
                                            lista += "\n " + lector.nombre+": "+corteMostradoAux['No. Totales'].detalle["TjExt-"+lector.id];
                                        }
                                    }
                                }

                                lista += "\n";
                                lista += "{center}";
                                lista += "\n** C A J A **\n"; //17
                                lista += "\n";
                                lista += "{right}";
                                lista += "Dinero en Caja: $ " + valorDineroEnCajaAux + "\n"; //12 19
                                lista += "\nFondo: $ " + corteCajaImpirmir.categoria[3].detalle[0].total; //13 20
                                lista += "\nVentas: $ " + corteCajaImpirmir.categoria[0].detalle[0].total;
                                lista += "\nTiempo Aire: $ " + corteCajaImpirmir.categoria[3].detalle[3].total; //16
                                lista += "\nPago de Servicios: $ " + corteCajaImpirmir.categoria[3].detalle[4].total; //17
                                lista += "\nTarjetas Virtuales: $ " + ((!corteMostradoAux["Dinero en Caja"].detalle["Tarjetas Virtuales"]) ? "0" : corteMostradoAux["Dinero en Caja"].detalle["Tarjetas Virtuales"]); //corteCajaImpirmir.categoria[3].detalle[5].total
                                lista += "\nEntradas: $ " + corteCajaImpirmir.categoria[3].detalle[6].total; //19
                                lista += "\nSalidas: $ " + corteCajaImpirmir.categoria[3].detalle[7].total; //20
                                lista += "\nProveedores: $ " + ((!corteMostradoAux["Dinero en Caja"].detalle["Pago a Proveedor"]) ? "0" : corteMostradoAux["Dinero en Caja"].detalle["Pago a Proveedor"]); //corteCajaImpirmir.categoria[3].detalle[9].total
                                lista += "\nDevoluciones: "; //22
                                lista += "\n Efectivo: $ " + corteCajaImpirmir.categoria[3].detalle[10].total; //22
                                lista += "\n Fiado: $ " + corteCajaImpirmir.categoria[3].detalle[11].total; //22
                                lista += "\n***";
                                lista += "{center}";

                                lista += "\n \nV " + versionApp;

                                Plugin_POS.imprimirStr(lista, deferred.resolve, deferred.reject);

                                
                            }else{
                                deferred.reject("Corte de caja NULL: ");
                            }
                    }
                    ).catch(function (error) {
                        deferred.reject("Sin permisos de escritura, agregue permisos de ajustes de la aplicación");
                });
                return deferred.promise;
            },
            imprimirProducto: function (sku) {
                var deferred = $q.defer();
                //Se crea la imagen
                let options = { "displayValue": true, "fontSize": 20 };
                if (sku.length == 5) {
                    options = { "format": "ean5", "displayValue": true, "fontSize": 20 };
                } else if (sku.length == 8) {
                    options = { "format": "ean8", "displayValue": true, "fontSize": 20 };
                } else if (sku.length == 13) {
                    options = { "format": "ean13", "displayValue": true, "fontSize": 20 };
                }
                $("#codigo_barras_impresion img").JsBarcode(sku, options);
                var codebar_img = $('#codigo_barras_impresion img').attr('src');

                var functionPrint = function () {
                    DatecsPrinter.feedPaper(200)
                        .then(function (success) {
                            var imagen = new Image();
                            imagen.onload = function () {
                                var canvas = document.createElement('canvas');
                                canvas.height = this.height;
                                canvas.width = this.width;
                                var context = canvas.getContext('2d');
                                context.drawImage(imagen, 0, 0);
                                var imageData = canvas.toDataURL('image/jpeg').replace(/^data:image\/(png|jpg|jpeg);base64,/, ""); //remove mimetype
                                DatecsPrinter.printImage(imageData, canvas.width, canvas.height, 1);
                            };
                            imagen.src = codebar_img;
                            return DatecsPrinter.feedPaper(200);
                        })
                        .then(function (success) {
                            return DatecsPrinter.feedPaper(200);
                        })
                        .then(function () {
                            deferred.resolve("OK");
                        })
                        .catch(function (error) {
                            console.error("No fue posible conectar la impresora.");
                            deferred.reject("No fue posible conectar la impresora: " + error);
                        });
                }

                DatecsPrinter.getStatus()
                    .then(function (status) {
                        console.log('Estatus impresora: ' + status);
                        return DatecsPrinter.listBluetoothDevices();
                    })
                    .then(function (addresses) {
                        functionPrint();
                    })
                    .catch(function (error) {
                        console.error("Impresora no conectada, se intenta iniciar conexion.");
                        DatecsPrinter.listBluetoothDevices()
                            .then(function (addresses) {
                                for (var cont = 0; addresses.length; cont++) {
                                    var device = addresses[cont];
                                    if (device.address == printer.macAddress) {
                                        return DatecsPrinter.connect(device);
                                    }
                                }
                            })
                            .then(function () {
                                functionPrint();
                            })
                            .catch(function (eror) {
                                console.error("No fue posible conectar la impresora: " + error);
                                deferred.reject("No fue posible conectar la impresora: " + error);
                            });
                    });
                return deferred.promise;
            },
            imprimirProductoSmartPOS: function (sku) {
                var deferred = $q.defer();
                $rootScope.permisosStorageTPVRoja().then(
                    function(){
                            //Se crea la imagen
                            let options = { "displayValue": true, "fontSize": 20 };
                            if (sku.length == 5) {
                                deferred.reject("Formato incorrecto");
                            } else if (sku.length == 8) {
                                Plugin_POS.imprimirSKU(sku, deferred.resolve, deferred.reject);
                            } else if (sku.length == 13) {
                                deferred.reject("Formato incorrecto");
                            }
                    }
                    ).catch(function (error) {
                        deferred.reject("Sin permisos de escritura, agregue permisos de ajustes de la aplicación");
                });
                return deferred.promise;
            }
        }
    }])