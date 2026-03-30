app.filter('reverse', function () {
    return function (items) {
        return items.slice().reverse();
    };
});
app.controller('salesController', [
    '$scope', '$parse', '$location', '$rootScope', '$log', 'factoryDownload', 'factoryCatalog', '$timeout', '$http', '$q', '$recursosVM', '$sce', '$modalVM', 'configAnalytics', 'DatecsPrinter', '$sync', '$printService', '$scanCB', '$Validate',
    function ($scope, $parse, $location, $rootScope, $log, factoryDownload, factoryCatalog, $timeout, $http, $q, $recursosVM, $sce, $modalVM, configAnalytics, DatecsPrinter, $sync, $printService, $scanCB, $Validate) { //, $cordovaFileTransfer
        var TAImp = 0;
        var TAObject = "";
        var listTA = [];
        var isTDC = false;

        $scope.disableByInput = false;
        $scope.disableByInputTrue = function () {
            $scope.disableByInput = true;
            $scope.$apply();
        }

        var objTDC = "";
        var timeoutTDC = "";
        $scope.showDetaleOfertas = true;
        $scope.tipoCierre = -1;

        //Variables envio correo/telefono
        $scope.viewContentEnvio = true;
        $scope.viewContentEnvioPS = true;
        $scope.viewEnvioCorreo = false;
        $scope.viewEnvioTelefono = true;
        $scope.comprobante = {};
        $scope.comprobante.telefonoEnvio = "";
        $scope.comprobante.correoEnvio = "";
        $scope.comprobanteServicio = {};
        $scope.comprobanteServicio.telefonoEnvio = "";
        $scope.comprobanteServicio.correoEnvio = "";
        $rootScope.selectPS;

        /*
        * Activar y desactivar QPS
        */
        if ($rootScope.configQPayQPS) {
            localStorage.setItem('configQPayQPSMonto', $rootScope.configQPayQPS.monto);
            localStorage.setItem('configQPayQPSActivo', $rootScope.configQPayQPS.activo);
            if ($rootScope.configQPayQPS.activo && $rootScope.configQPayQPS.monto && !isNaN($rootScope.configQPayQPS.monto)) {
                $scope.montoQPS = $rootScope.configQPayQPS.monto;
            } else {
                $scope.montoQPS = 0;
            }
        } else if (!$rootScope.configQPayQPS && localStorage.getItem('configQPayQPSActivo') != null && localStorage.getItem('configQPayQPSActivo').toLowerCase() != 'false' && !isNaN(localStorage.getItem('configQPayQPSMonto'))) {
            $scope.montoQPS = localStorage.getItem('configQPayQPSMonto');
        } else {
            $scope.montoQPS = 0;
        }

        //Variables Tiket venta
        $scope.ticketVenta = {};

        // Variables Qpay
        $scope.isQpay = false;
        $scope.contadorIntentosQpay = 0;

        $scope.salesConfig = {
            validarExistenciaInventario: false
        }

        if (!$rootScope.dispositivoQpayConectado) {
            $rootScope.dispositivoQpayConectado = false;
        };

        $scope.ticketInfo = {
            objVenta: [],
            objTDC: [],
            nombreMacario: ''
        };
        $scope.signaturePad = [];
        $scope.imageFirma = '';
        $scope.transaccionQpay = {};
        $scope.transaccionQpayDB = {};
        $scope.procesoQpay = false;
        $scope.showAumentar = false;
        $scope.correoClienteEnvioVoucher = '';
        $scope.checkBluetooth = true;


        //Impresion ticket TPV
        $scope.ventaParaImprimir;
        $scope.totalVentaParaImprimir;
        $scope.centaImprimir;

        //Bandera para Qpay en Tpv
        $scope.tpvPagoQpay = (($rootScope.isTPV) && $scope.bndTpvConfig && $scope.bndTpvConfig.inicioPagoQPay) ? true : false;

        $timeout(function () {
            // $scope.loadImageCanvasWithWatermark();
            //Fiados
            $scope.iniciarFiados();
        }, 8000);
        /**
        * Función para preparar Canvas de la firma de QPay a partir de la respuesta de la transacción
        * @author Alex
        * @since 12/06/2018
        */
        $scope.loadImageCanvasWithWatermark = function (CodigoAprobacion, Fecha, nombreAfiliacion) {
            //Preparar marca de Agua
            var c = document.getElementById("watermark");
            var ctx = c.getContext("2d");
            ctx.fillStyle = "#CACACA";
            var image = new Image();
            $scope.imageWatermark = "";
            // Make sure the image is loaded first otherwise nothing will draw.
            image.onload = function () {
                ctx.drawImage(image, 0, 0);
                ctx.font = "12px Georgia";
                ctx.fillText(CodigoAprobacion + "      " + Fecha + "       " + CodigoAprobacion + "      " + Fecha + "       " + CodigoAprobacion, 10, 10);
                ctx.fillText(nombreAfiliacion + "      " + CodigoAprobacion + "      " + nombreAfiliacion + "      " + CodigoAprobacion + "      " + nombreAfiliacion, 10, 30);
                ctx.fillText(CodigoAprobacion + "      " + Fecha + "       " + CodigoAprobacion + "      " + Fecha + "       " + CodigoAprobacion, 10, 50);
                ctx.fillText(nombreAfiliacion + "      " + CodigoAprobacion + "      " + nombreAfiliacion + "      " + CodigoAprobacion + "      " + nombreAfiliacion, 10, 70);
                ctx.fillText(CodigoAprobacion + "      " + Fecha + "       " + CodigoAprobacion + "      " + Fecha + "       " + CodigoAprobacion, 10, 90);
                ctx.fillText(nombreAfiliacion + "      " + CodigoAprobacion + "      " + nombreAfiliacion + "      " + CodigoAprobacion + "      " + nombreAfiliacion, 10, 110);
                ctx.fillText(CodigoAprobacion + "      " + Fecha + "       " + CodigoAprobacion + "      " + Fecha + "       " + CodigoAprobacion, 10, 130);
                ctx.fillText(nombreAfiliacion + "      " + CodigoAprobacion + "      " + nombreAfiliacion + "      " + CodigoAprobacion + "      " + nombreAfiliacion, 10, 150);
                ctx.fillText(CodigoAprobacion + "      " + Fecha + "       " + CodigoAprobacion + "      " + Fecha + "       " + CodigoAprobacion, 10, 170);
                $scope.imageWatermark = c.toDataURL();
                aplicateMark();
            }

            image.src = "img/qpay/watermark.png";
            var aplicateMark = function () {
                //Agregar marca de agua a Canvas de Firma
                $scope.canvasWrapper = document.getElementById("signature-pad");
                $scope.canvasFirma = $scope.canvasWrapper.querySelector("canvas");
                $scope.signaturePad = new SignaturePad($scope.canvasFirma);
                $scope.canvasFirmaCtx = $scope.canvasFirma.getContext("2d");

                var image = new Image();
                // Make sure the image is loaded first otherwise nothing will draw.
                image.src = $scope.imageWatermark;
                image.onload = function () {
                    $scope.canvasFirmaCtx.drawImage(image, 0, 0);
                    window.onresize = $scope.resizeCanvas;
                    $scope.imagenConMarcaDeAguaNulaBase64 = $scope.signaturePad.toDataURL();
                    $scope.resizeCanvas();
                }

            }

        }

        /**
         * Funcion para cargar comisiones en los scope de pago con TDC
         * @author oreyes
         * @since 24/05/2017
         *
         */
        $scope.cargarComisiones = function () {
            if ($rootScope.comisionesDeVentas) {
                $scope.condicionCliente = $rootScope.comisionesDeVentas.condicionCliente;
                $scope.comisionCliente = $rootScope.comisionesDeVentas.comisionCliente;
                $scope.porcentajeComison = $rootScope.comisionesDeVentas.porcentajeComison;
                $scope.proveedorTDCTPV = $rootScope.proveedorDeVentas;
                $scope.versionComisiones = $rootScope.versionComisiones;
            }
        };

        /**
         * Carrusel de Tiempo Aire
         */
        $scope.getTAByList = function (index) {
            return $rootScope.catalogTACarrusel[index];
        }

        $rootScope.catalogTACarrusel = [];
        $scope.loadCarruselTA = function () {
            $rootScope.catalogTACarrusel = [];
            var contadorProducto = 0;
            var arraySlide = [];
            let cantProdFav = 8;
            for (var i = 0; i < $rootScope.catalogCompany.length; i++) {
                if (contadorProducto == 0) {
                    arraySlide = [];
                    arraySlide.push($rootScope.catalogCompany[i]);
                    contadorProducto++;
                } else if (contadorProducto == cantProdFav) {
                    arraySlide.push($rootScope.catalogCompany[i]);
                    $rootScope.catalogTACarrusel.push(arraySlide);
                    contadorProducto = 0;
                } else {
                    arraySlide.push($rootScope.catalogCompany[i]);
                    contadorProducto++;
                }
            }
            if (contadorProducto != 0)
                $rootScope.catalogTACarrusel.push(arraySlide);
        }

        //validar si las comisionesVentas esta vacio nos vamos a consultar.
        if (!$rootScope.comisionesDeVentas || Object.keys($rootScope.comisionesDeVentas).length === 0) {
            /********************************************************
             * Se obtienen comisiones
             *********************************************************
             * Se relaiza consulta para obtener las comisiones de qpay
             * a firebase
             ********************************************************/
            $rootScope.getQpayCommission().then(function (res) {
                console.log('comisiones cargadas');
                $rootScope.comisionesDeVentas = res.comisiones;
                $rootScope.proveedorDeVentas = res.proveedor;
                $rootScope.versionComisiones = res.versionComisiones;

                $scope.cargarComisiones();
            }, function (err) {
                console.log('comisiones no cargadas problemas con el internet ');
                $rootScope.comisionesDeVentas = {};
            });
        } else {
            $scope.cargarComisiones();
        }
        $rootScope.psFlag = 0;

        //Repositorio imágenes
        // if (cb != null) {
        // CUIDADO QUITAR COMMENT
        $scope.storeImages = cordova.file.dataDirectory;




        //var storeImages = cordova.file.dataDirectory;
        // }else{
        // 	var storeImages = "images/";
        // }
        /**
         * Habilita la rotación únicamente en dispositivos ios.
         * Return true para habilitar o Return false para deshabilitar.
         */
        window.shouldRotateToOrientation = function (degrees) {
            // return true;
            return false;
        }

        //Hide Sidebar
        $(".sidebar-right").removeClass("sidebar-open");

        $rootScope.initFirebase(undefined, idTienda);

        document.addEventListener("deviceready", salesReady, false);

        function salesReady() {
            if (!$rootScope.isTPV) {
                $rootScope.showVideoTutorial("ventas");
            }

            $(document).ready(function () {
                setTimeout(function () {
                    var envioTicket = localStorage.getItem('envioTicket');
                    if (typeof envioTicket == "undefined" || envioTicket == null) {
                        envioTicket = true;
                    }
                    if (envioTicket == "false") {
                        envioTicket = false;
                    }
                    $("#cmn-toggle-EnvioTicket").prop("checked", envioTicket);
                    $("#cmn-toggle-EnvioTicket").change(function () {
                        localStorage.setItem('envioTicket', $("#cmn-toggle-EnvioTicket").prop("checked"));
                    });
                }, 1000);
            });

            setTimeout(function () {
                //console.log("focus input")
                $("input").focus(function () {
                    if (this.value == '0') {
                        this.value = '';
                    }
                    if (this.value == '0.0') {
                        this.value = '';
                    }
                });
            }, 10000);

            var dev_width = screen.width;
            var dev_height = screen.height;
            var parent_container_height = dev_height - 80;
            $("#container-favorites").height(dev_height - 431);

            window.addEventListener("orientationchange", function orientationChange(e) {
                var orientation = "portrait";
                if (window.orientation == -90 || window.orientation == 90) {
                    orientation = "landscape";
                }
                $("#container-favorites").height(dev_height - 431);
                $("#container-favorites").css("overflow", "scroll");
            }, true);

            //TIPO GANANCIA VENTA RAPIDA
            var tipoGananciaPeso = localStorage.getItem("tipoGananciaPeso");
            if (typeof tipoGananciaPeso != "undefined" && tipoGananciaPeso != null) {
                $('#tipoGanancia').prop('checked', tipoGananciaPeso === "true");
            }
            $('#tipoGanancia').change(function () {
                var tipoGananciaPeso = $(this).prop('checked');
                localStorage.setItem("tipoGananciaPeso", tipoGananciaPeso);
            });
            $('#tipoGanancia').bootstrapToggle({
                on: ' $ ',
                off: ' % '
            });
            //Se carga carrusel de TA
            $scope.loadCarruselTA();
        }//******* E N D  salesReady

        $scope.mostrarOcultarDetalleOFertas = function () {
            $scope.showDetaleOfertas = !$scope.showDetaleOfertas;
        }

        factoryDownload.service4("productos/0000111123919.png");
        factoryDownload.service5();

        $rootScope.direccion = $location.path();

        $scope.search = "off";
        $scope.tabActivo = "tarjeta";
        $scope.teclado = true;
        $scope.venta = 1;
        $scope.startSale = false;
        $scope.recarga = false;
        $scope.compania = 'telcel';
        $scope.showCatalogService = false;
        $scope.showCatalogCategory = false;
        $scope.showCatalogTE = false;
        $scope.div_active_telcel = 'airtime';
        $scope.cantidadta = 0;
        $scope.inicio = 0;
        /* Controla que sección está activa en el tab, categorias, tiempo aire etc. */
        $scope.activeSection = "fav";
        /* Guarda la palabra de búsqueda al realizar una búsqueda en ventas. */
        $scope.searchWord = "";
        /* Guarda los productos por categoría. */
        $scope.productsByCategory = [];
        /* Guarda los distintos planes de Tiempo Aire*/
        $scope.catalogPlansTelcel = [];
        /* Guarda los distintos datos de Tiempo Aire*/
        $scope.catalogDatasTelcel = [];
        /* Guarda los distintos precios de Tiempo Aire*/
        $scope.catalogCompanyPrice = [];
        /*Guarda las unidades de medida de productos con granel*/
        $scope.units = Array();
        /*Guarda el producto granel esperando la unidades de medida*/
        $scope.productWithGranel = null;
        /*Guarda los valores provicionales de granel, salePrice y stock*/
        $scope.productInfoGranel = null;
        /*Guarda un object de los numero de TE.*/
        $scope.model_terjetaE = {};
        /*Guarda un array con un nuevo producto*/
        $scope.prodEdit = {};
        $scope.prodNuevo = {};
        $scope.bulkProductNew = {};
        /*Guarda ruta de la imagen por default*/
        $scope.imgDefault = "images/no_disponible.png";
        /*Guarda el numero de telefono y su confirmación para una recarga*/
        $scope.recargaTA = {};
        $scope.recargaTA.numPhone1 = "";
        $scope.recargaTA.numPhone2 = "";
        /*Guarda Saldo Bolsa Electronica*/
        $scope.saldoBolsaE = 0;
        /*Guarda Saldo Comisiones*/
        $scope.saldoComisiones = 0;

        /**
         *	Carga el swiper de Catalogo TA
         **/
        $scope.showCatalogTA = false;
        $scope.showTipVM = false;
        var swiperCarriers;
        $scope.changeCatalogTA = function () {
            $scope.showCatalogTA = false;
            $scope.showTipVM = false;
            setTimeout(function () {
                //console.log("Cambiando bandera true");
                $scope.showCatalogTA = true;
                $scope.showTipVM = true;
                if (!$scope.$$phase) $scope.$apply();
                setTimeout(function () {
                    // $(".tiempo_aire").click();
                    var dataModal = {
                        idContent: "modalCatalogoTA"
                    };

                    $modalVM.footer(dataModal);

                    var dataModal = {
                        buttonCloseModal: true,
                        blockModal: true,
                        idContent: "saldosBolElecTA",
                        activeButtonAcept: false,
                        activeButtonCancel: false,
                    }

                    $modalVM.html(dataModal);
                    if (!swiperCarriers) {
                        swiperCarriers = new Swiper('.swiper-containerTA', {
                            pagination: '.swiper-paginationTA',
                            slidesPerView: 'auto',
                            paginationClickable: true
                        });
                    } else {
                        swiperCarriers = new Swiper('.swiper-containerTA', {
                            pagination: '.swiper-paginationTA',
                            slidesPerView: 'auto',
                            paginationClickable: true
                        });
                        //swiperCarriers.slideTo(0);
                    }
                }, 90);
            }, 90);




        };

        $scope.closeModalCatalogTA = function () {
            $modalVM.close(4);
            $modalVM.close(3);
        }

        /**
         *	Carga el swiper de Catalogo TA
         **/
        $scope.changeCatalogService = function () {
            //console.log("Click changeCatalogService");
            $rootScope.noExistCatalogo = false;
            $.each($rootScope.catalogService, function (index, value) {
                if ($rootScope.arrayImageNotFundService[value.id] == "true")
                    $rootScope.noExistCatalogo = true;
            });
            $scope.showCatalogService = true;
            if (!$scope.$$phase) $scope.$apply();

            setTimeout(function () {
                var dataModal = {
                    buttonCloseModal: true,
                    blockModal: false,
                    idContent: "modalPageServices",
                    activeButtonAcept: false,
                    activeButtonCancel: false,
                    functionCancel: $scope.closePopTAButton
                };
                $modalVM.html(dataModal);
            }, 90);
        };

        /**
         *	Carga el swiper de Catalogo Categorias
         **/
        $scope.changeCatalogCategory = function () {
            $scope.showCatalogCategory = false;
            setTimeout(function () {
                $scope.showCatalogCategory = true;
                if (!$scope.$$phase) $scope.$apply();
                setTimeout(function () {
                    $(".catalogo_btn").click();
                }, 90);
            }, 90);
        };
        //changeActiveSection('granel')

        /**
         *	Carga el swiper de Catalogo TE
         **/
        $scope.changeCatalogTE = function () {
            var dataModal = {
                buttonCloseModal: true,
                blockModal: false,
                idContent: "modalTarjetasElect",
                activeButtonAcept: false,
                activeButtonCancel: false,
            }

            $modalVM.html(dataModal);
        };

        $scope.goMonedero = function () {
            $location.path("/bolsa_fabricante");
        }

        /**
         *	Altura de la pantalla
         **/
        $scope.heightScroll = document.body.scrollHeight - 115;
        $scope.heightScrollCliente = document.body.scrollHeight - 115;
        $rootScope.getScrollHeight = function () {
            // 198px
            $scope.heightScroll = document.body.scrollHeight - 55;
        }
        $rootScope.getScrollHeightCliente = function () {
            // 198px
            $scope.heightScrollCliente = document.body.heightScrollCliente - 55;
            if (isNaN($scope.heightScrollCliente)) {
                $scope.heightScrollCliente = 250;
            }
        }




        $rootScope.respSearchProductShow = false;
        // if(rs.rows.length>0){
        $rootScope.objSearchResult = [];
        $rootScope.objSearchResultSecond = [];
        $rootScope.countCaracterSearch = 0;
        $rootScope.msgRespSearchProd = "";
        $rootScope.textSearchProduct = "";

        $rootScope.SearchBaseSec = function () {

            if (dbSql != null) {

                var textSearch = String($rootScope.textSearchProduct).replace(" ", "%");
                $rootScope.msgRespSearchProd = "Productos existentes :";
                $rootScope.msgRespSearchProd2 = "Buscando sugerencias ...";
                $scope.$apply();
                var arrayData = ["%" + textSearch + "%", "%" + textSearch + "%", "%" + textSearch + "%"];

                $scope.barre_search = $scope.barre_search.substring(0, $scope.barre_search.length - 1);
                //console.log("supprimer row",$scope.barre_search);

                var functionSuccessSecond = function (tx2, rs2) {
                    if (rs2.rows.length > 0) {
                        for (var i = 0; i < rs2.rows.length; i++) {
                            $rootScope.objSearchResultSecond.push(rs2.rows.item(i));
                            // alert("descargar producto"+$rootScope.objSearchResultSecond);
                            if (!$scope.$$phase) $scope.$apply();
                        }

                        $rootScope.msgRespSearchProd2 = "Las sugerencias son:";
                        $scope.$apply();
                        $rootScope.getScrollHeight();
                    } else {
                        $rootScope.msgRespSearchProd2 = "¡Sin registros!";
                        $rootScope.objSearchResultSecond = [];
                        $scope.$apply();
                        // $rootScope.getScrollHeight();
                    }
                };

                dbSql.makeInDB("SELECT pro.*, plug.precioVenta as precioVentaSugerido, plug.precioCompra as precioCompraSugerido FROM tb_productos pro LEFT join (SELECT * FROM tb_plug_and_sell GROUP BY idProd) plug on (pro.id = plug.idProd) WHERE pro.isMultiprod = 0 AND (REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LOWER(pro.nombre),'á','a'), 'é','e'),'í','i'),'ó','o'),'ú','u'),'ñ','n') like REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LOWER(?),'á','a'), 'é','e'),'í','i'),'ó','o'),'ú','u'),'ñ','n') or REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LOWER(pro.descripcion),'á','a'), 'é','e'),'í','i'),'ó','o'),'ú','u'),'ñ','n') like REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LOWER(?),'á','a'), 'é','e'),'í','i'),'ó','o'),'ú','u'),'ñ','n') or pro.codigoBarras like ?) AND pro.codigoBarras  not in (" + $scope.barre_search + ") " + String($rootScope.skusQuickSale).replace("codigoBarras", "pro.codigoBarras") + " LIMIT 70;", arrayData, functionSuccessSecond);
            }

        }


        $rootScope.searchProduct = function () {
            $rootScope.countCaracterSearch++;
            setTimeout(function () {
                $rootScope.countCaracterSearch--;
                if ($rootScope.countCaracterSearch < 1) {
                    $rootScope.objSearchResult = [];
                    $rootScope.objSearchResultSecond = [];
                    if (String($rootScope.textSearchProduct) != "" && String($rootScope.textSearchProduct).length > 2) {
                        $rootScope.respSearchProductShow = true;
                        if (dbSql != null) {
                            $rootScope.msgRespSearchProd = "Buscando ...";
                            //Subiendo el scroll de busqueda
                            setTimeout(function () {
                                var elementList = document.getElementById('buscador-input_dropdown');
                                if (elementList)
                                    elementList.scrollTop = '0';
                                // document.getElementById('buscador-input_dropdown').scrollTop = '0';
                            }, 500);

                            if (!$scope.$$phase) $scope.$apply();
                            $rootScope.searchGeneral = "";
                            var textSearch = String($rootScope.textSearchProduct).replace(" ", "%");
                            var arrayData = ["%" + textSearch + "%", "%" + textSearch + "%", "%" + textSearch + "%"];
                            // var arrayData = ["%"+$rootScope.textSearchProduct+"%","%"+$rootScope.textSearchProduct+"%","%"+$rootScope.textSearchProduct+"%"];
                            var functionSuccess = function (tx, rs) {
                                $rootScope.msgRespSearchProd = "";
                                $scope.barre_search = "";
                                if (rs.rows.length > 0) {
                                    for (var i = 0; i < rs.rows.length; i++) {
                                        $rootScope.objSearchResult.push(rs.rows.item(i))


                                        $scope.barre_search += "'" + rs.rows.item(i).codigoBarras + "',";
                                        //console.log("$scope.barre_search",$scope.barre_search);

                                        if (!$scope.$$phase) $scope.$apply();
                                    }
                                    $rootScope.searchGeneral = $rootScope.objSearchResult + $rootScope.SearchBaseSec();
                                } else {
                                    $rootScope.SearchBaseSec();
                                    $rootScope.msgRespSearchProd = "¡Sin registros en Inventario!";
                                    if (!$scope.$$phase) $scope.$apply();

                                }
                                if (!$scope.$$phase) $scope.$apply();
                            };
                            dbSql.makeInDB("SELECT * FROM tb_inventario WHERE REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LOWER(nombre),'á','a'), 'é','e'),'í','i'),'ó','o'),'ú','u'),'ñ','n') like REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LOWER(?),'á','a'), 'é','e'),'í','i'),'ó','o'),'ú','u'),'ñ','n') or REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LOWER(descripcion),'á','a'), 'é','e'),'í','i'),'ó','o'),'ú','u'),'ñ','n') like REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LOWER(?),'á','a'), 'é','e'),'í','i'),'ó','o'),'ú','u'),'ñ','n') or codigoBarras like ? " + $rootScope.skusQuickSale, arrayData, functionSuccess);
                        }
                    } else if (String($rootScope.textSearchProduct) == "") {
                        $rootScope.msgRespSearchProd = "";
                        $rootScope.textSearchProduct = "";
                        $rootScope.respSearchProductShow = false;
                        if (!$scope.$$phase) $scope.$apply();
                    }
                }
                $rootScope.getScrollHeight();
            }, 1500);
        }

        $scope.getProductosFavoritosByList = function (index) {
            return $rootScope.productosFavoritos[index];
        }

        /**
         * Consulta una vista para obtener los productos favoritos existentes.
         */



        $scope.getProductosBulkByList = function (index) {
            return $rootScope.productosBulk[index];
        }

        /**
         *	Abrir la modal de nuevo producto favorito
         *  Desde favoritos
         **/

        $scope.addProductFavorite = function () {
            $scope.prodNuevo = {};
            $scope.getUnits(true);
            $scope.modalNuevoProducto();
        }

        /**
        * Función temporal para cargar distribuidores
        * by Alex 16-04-18
        **/
        $scope.selec_distribuidores = [];
        $scope.getDistribuidores = function () {
            var getDistibuidoresSuccess = function (tx, rx) {
                for (position = 0; position < rx.rows.length; position++) {
                    var selec_distribuidores = {
                        'id': rx.rows.item(position).id,
                        'nombre': rx.rows.item(position).nombre
                    };
                    var pos = $scope.selec_distribuidores.map(function (e) { return e.id; }).indexOf(selec_distribuidores.id);
                    if (pos === -1)
                        $scope.selec_distribuidores.push(selec_distribuidores);
                    else
                        $scope.selec_distribuidores[pos].nombre = selec_distribuidores.nombre;
                }
                if (!$scope.$$phase) $scope.$apply();
            };
            dbSql.makeInDB("SELECT DISTINCT (id), nombre FROM tb_distribuidores_externos ORDER BY nombre", [], getDistibuidoresSuccess);
        }
        $scope.getDistribuidores();

        /**
         *	Abrir la modal de venta rapida
         * Es para agregar un producto rapido
         **/

        $scope.openQuickSale = function () {
            $("#modal-ventaRapida").modal("show");
        }
        //Variable para saber cual producto seleccionado
        $scope.selectProductQuickSale = "";
        //Variable donde se guarda la informacion del producto para venta rapida
        $scope.productQuickSale = {};

        /*
         * Boton agregar otro producto en venta rapida
         */
        $scope.btnAddOtherProductQuickSale = function () {
            if ($scope.validateQuickSale()) {
                $scope.addProductQuickSale();
                $scope.cleanQuickSale();
                $scope.messageShow("Agregado.", 1500);
            }
        }

        /*
         * Boton aceptar en venta rapida
         */
        $scope.btnOkQuickSale = function () {
            if ($scope.validateQuickSale()) {
                $scope.addProductQuickSale();
                $("#modal-ventaRapida").modal("hide");
                $scope.cleanQuickSale();
            }
        }

        /*
         * funcion para agregar el producto a la libreta de ventas
         */
        $scope.addProductQuickSale = function () {
            console.log("adding product");
            switch ($scope.selectProductQuickSale) {
                case 1:
                    $scope.processCodeQuickSale("60100", angular.copy($scope.productQuickSale));
                    break;
                case 2:
                    $scope.processCodeQuickSale("50100", angular.copy($scope.productQuickSale));
                    break;
                case 3:
                    $scope.processCodeQuickSale("80100", angular.copy($scope.productQuickSale));
                    break;
                case 4:
                    $scope.processCodeQuickSale("70000", angular.copy($scope.productQuickSale));
                    break;
                case 5:
                    $scope.processCodeQuickSale("90100", angular.copy($scope.productQuickSale));
                    break;
                case 6:
                    $scope.processCodeQuickSale("20100", angular.copy($scope.productQuickSale));
                    break;
                case 7:
                    $scope.processCodeQuickSale("30100", angular.copy($scope.productQuickSale));
                    break;
                case 8:
                    $scope.processCodeQuickSale("70100", angular.copy($scope.productQuickSale));
                    break;
            }
        }

        /*
         * funcion para limpiar formulario venta rapida
         */
        $scope.cleanQuickSale = function () {
            $scope.selectProductQuickSale = "";
            $scope.productQuickSale = {};
            document.activeElement.blur();
        }
        /*
         * funcion para validar formulario venta rapida
         */
        $scope.validateQuickSale = function () {
            if ($scope.selectProductQuickSale == "") {
                $scope.messageShow(" <strong>¡Ups!</strong> Seleccione un tipo de producto.");
                return false;
            }
            else if ($scope.productQuickSale && (!$scope.productQuickSale.precioVenta || $scope.productQuickSale.precioVenta == "")) {
                $scope.messageShow(" <strong>¡Ups!</strong> Ingrese un Precio de Venta.");
                return false;
            } else if ($scope.productQuickSale && (!$scope.productQuickSale.ganancia || $scope.productQuickSale.ganancia == "")) {
                $scope.messageShow(" <strong>¡Ups!</strong> Ingrese una Ganancia.");
                return false;
            } else if ($scope.productQuickSale && $scope.productQuickSale.ganancia &&
                $scope.productQuickSale.precioVenta && $scope.productQuickSale.precioVenta < $scope.productQuickSale.ganancia &&
                $('#tipoGanancia').prop('checked')) {
                $scope.messageShow(" <strong>¡Ups!</strong> No puedes ganar mas del precio de venta.");
                return false;
            } else if ($scope.productQuickSale && $scope.productQuickSale.ganancia &&
                $scope.productQuickSale.precioVenta && $scope.productQuickSale.ganancia > 100 &&
                !$('#tipoGanancia').prop('checked')) {
                $scope.messageShow(" <strong>¡Ups!</strong> No puedes ganar mas del precio de venta.");
                return false;
            }
            return true;
        }




        /**
         * Consulta la vista de inventario para obtener los productos existentes
         * por categoría
         */
        $scope.getProductsByCategory = function (categoryId) {
            $scope.productsByCategory = [];
            if (dbSql != null) {
                // var arrayColumns=["*"];
                // var condition="IdCategory = ?";
                var arrayData = [categoryId];

                var functionSuccess = function (tx, rs) {
                    for (var i = 0; i < rs.rows.length; i++) {
                        if (rs.rows.item(i).smallImagePath != "" && rs.rows.item(i).smallImagePath != null)
                            $rootScope.validateImages("image_" + rs.rows.item(i)._id, rs.rows.item(i).smallImagePath, i, "category");
                        $scope.productsByCategory.push($rootScope.setObjectProductInventory(rs.rows.item(i)));
                    }
                    if (!$scope.$$phase) $scope.$apply(); // try{$scope.$apply();}catch(err){}
                };
                // dbSql.makeInDB('SELECT inv.*, img.path FROM ProductInventory inv LEFT JOIN ProductImages img ON inv.rscId = img.id WHERE IdCategory = ?',arrayData,functionSuccess);//ProductInventory_784_30142
                dbSql.makeInDB('SELECT inv.* FROM ProductInventory inv WHERE IdCategory = ?', arrayData, functionSuccess); //ProductInventory_784_30142

                // dbSql.selectRows("ProductInventory", arrayColumns, condition, arrayData, functionSuccess);
            }
        }

        $scope.getImageNotFund = function (index, page) {
            var pageTotal = parseInt(page) * 9;
            if (!$scope.$$phase) $scope.$apply(); // try{$scope.$apply();}catch(err){}
            return $rootScope.arrayImageNotFund[index + parseInt(pageTotal)];
        }

        $scope.getImageNotFundBack = function (index, page) {
            var pageTotal = parseInt(page) * 9;
            if (!$scope.$$phase) $scope.$apply(); // try{$scope.$apply();}catch(err){}
            return $rootScope.arrayImageNotFundBack[index + parseInt(pageTotal)];
        }

        //Guardar las imagenes que no se encuentren

        // $rootScope.arrayImageNotFundHelpService=[];

        $scope.getPlansTelcel = function () {
            $scope.catalogPlansTelcel = [];

            if (dbSql != null) {
                var arrayColumns = ["*"];
                var condition = "idTipoPlan = ? or idTipoPlan = ?"; //AND age < ?
                var arrayData = [1, 3];

                var functionSuccess = function (tx, rs) {
                    for (var i = 0; i < rs.rows.length; i++) {
                        $scope.catalogPlansTelcel.push(rs.rows.item(i))
                    }
                    // swiperTA.progress;
                    if (!$scope.$$phase) $scope.$apply(); // try{$scope.$apply();}catch(err){}
                };

                dbSql.selectRows("TelcelPlans", arrayColumns, condition, arrayData, functionSuccess);

            }
        }

        $scope.getDataTelcel = function () {
            $scope.catalogDatasTelcel = [];

            if (dbSql != null) {
                var arrayColumns = ["*"];
                var condition = "idTipoPlan = ?"; //AND age < ?
                var arrayData = [2];

                var functionSuccess = function (tx, rs) {
                    for (var i = 0; i < rs.rows.length; i++) {
                        $scope.catalogDatasTelcel.push(rs.rows.item(i))
                    }
                    // swiperTA.progress;
                    if (!$scope.$$phase) $scope.$apply(); // try{$scope.$apply();}catch(err){}
                };

                dbSql.selectRows("TelcelPlans", arrayColumns, condition, arrayData, functionSuccess);

            }
        }

        $scope.changeSaleTelcel = function (event) {
            $modalVM.close(3);
            $scope.div_active_telcel = event;
            var dataModal = {
                buttonCloseModal: true,
                blockModal: true,
                idContent: "modal_telcel",
                activeButtonAcept: false,
                activeButtonCancel: false,
            }

            $timeout(function () {
                $modalVM.html(dataModal);
            }, 100);

            if (!$scope.$$phase) $scope.$apply(); // try{$scope.$apply();}catch(err){}
        }

        /*Obtiene las distintas compañias de Tiempo aire */
        // $scope.getCatalogTE();
        $scope.getPlansTelcel();
        $scope.getDataTelcel();

        /**
         * Este método es ejecutado al seleccionar un resultado de coincidencias en el autocomplete.
         * Para este caso, agrega el producto seleccionado en las coincidencias, a la venta.
         */
        $scope.selectedObjectAction = function (selectedObject, isNew) {

            //console.log("selectedObject",selectedObject);
            document.activeElement.blur();
            setTimeout(function () {

                //console.log("selectedObject",selectedObject);
                if (isNew) {
                    var bndGranel = false;
                    if (selectedObject.isAgranel == 1 || selectedObject.isAgranel == "1") {
                        bndGranel = true;
                    }

                    //console.log("Es nuevo",selectedObject);
                    // $scope.getCategories(true);
                    $scope.getUnits();
                    if (bndGranel) {
                        // 	//Cuando es a Granel, obtiene la unidad de medida con valor 1 de la tabla relacional.
                        //console.log("Producto granel, buscando unidad de medida");
                        var arrayColumns = ["cantidad as quantity,idUM as id_MeasurementUnits"];
                        var condition = "idProducto = ? AND cantidad = 1";
                        var arrayData = [String(selectedObject.id)];
                        var functionSuccess = function (tx, rs) {
                            //console.log("Buscando unidad de medida..");
                            var unidadDeMedidaConsultada = parseInt(selectedObject.idUnidadDeMedida);
                            if (rs.rows.length > 0) {
                                //console.log("rs.rows.item(0)",rs.rows.item(0),"rs.rows.item(0)",rs.rows.item(0).quantity,"parseInt(rs.rows.item(0))",parseInt(rs.rows.item(0).quantity));
                                unidadDeMedidaConsultada = parseInt(rs.rows.item(0).id_MeasurementUnits);
                            }
                            var objProduct = {};
                            objProduct.id = String(selectedObject.id);
                            // objProduct._id = "ProductInventory_"+idTienda+"_"+selectedObject.codigoBarras;
                            objProduct.precioVenta = parseFloat(selectedObject.precioVenta) > 0 ? parseFloat(selectedObject.precioVenta) : 0;
                            objProduct.precioCompra = parseFloat(selectedObject.precioCompra) > 0 ? parseFloat(selectedObject.precioCompra) : 0;
                            objProduct.rotacion = parseFloat(selectedObject.rotacion);
                            objProduct.nombre = selectedObject.nombre;
                            objProduct.descripcion = selectedObject.descripcion;
                            objProduct.codigoBarras = selectedObject.codigoBarras;
                            objProduct.numProdExistencia = parseInt(1000);
                            objProduct.favorito = "false";
                            objProduct.profit = parseFloat(selectedObject.precioVenta) - parseFloat(selectedObject.precioCompra);
                            objProduct.isAgranel = bndGranel;
                            // objProduct.idSubcategoria = 10000;
                            objProduct.idSubcategoria = selectedObject.idSubcategoria;
                            objProduct.idUnidadDeMedida = unidadDeMedidaConsultada;
                            objProduct.pathSmallBitmap = storeImages + "productos/" + selectedObject.codigoBarras + ".png";
                            objProduct.path = storeImages + objProduct.pathSmallBitmap;
                            objProduct.plugAndSell = false;
                            if (selectedObject.forzarPrecio)
                                objProduct.forzarPrecio = selectedObject.forzarPrecio;
                            objProduct.idFabricante = ((selectedObject.idFabricante) ? selectedObject.idFabricante : "77");
                            console.log("objProduct Nuevo ", objProduct);

                            if (!selectedObject.forzarPrecio && selectedObject.precioVentaSugerido &&
                                selectedObject.precioVentaSugerido > 0) {

                                objProduct.precioVenta = parseFloat(selectedObject.precioVentaSugerido) > 0 ? parseFloat(selectedObject.precioVentaSugerido) : 0;
                                objProduct.precioCompra = parseFloat(selectedObject.precioCompraSugerido) > 0 ? parseFloat(selectedObject.precioCompraSugerido) : 0;
                                objProduct.plugAndSell = true;

                            }

                            $scope.showBulkProductNew(objProduct);
                            // $scope.agregarProductoAlInventario(objProduct);
                            // $scope.agregarProductoVenta(objProduct);


                        };
                        dbSql.selectRows("tb_granel_salida_vm", arrayColumns, condition, arrayData, functionSuccess);
                    } else {
                        // //console.log("No es producto granel, no se buscara unidad de medida");
                        //Cuando no es a granel, no hace el query en unidad de medida

                        var objProduct = {};
                        objProduct.id = String(selectedObject.id);
                        // objProduct._id = "ProductInventory_"+idTienda+"_"+selectedObject.codigoBarras;
                        objProduct.precioVenta = parseFloat(selectedObject.precioVenta) > 0 ? parseFloat(selectedObject.precioVenta) : 0;
                        objProduct.precioCompra = parseFloat(selectedObject.precioCompra) > 0 ? parseFloat(selectedObject.precioCompra) : 0;
                        objProduct.rotacion = parseFloat(selectedObject.rotacion);
                        objProduct.nombre = selectedObject.nombre;
                        objProduct.descripcion = selectedObject.descripcion;
                        objProduct.codigoBarras = selectedObject.codigoBarras;
                        objProduct.totalExistencia = selectedObject.numProdExistencia;
                        objProduct.numProdExistencia = parseInt(0);
                        objProduct.favorito = "false";
                        objProduct.profit = parseFloat(selectedObject.precioVenta) - parseFloat(selectedObject.precioCompra);
                        objProduct.isAgranel = bndGranel;
                        // objProduct.idSubcategoria = 10000;
                        objProduct.idSubcategoria = selectedObject.idSubcategoria;
                        objProduct.idUnidadDeMedida = parseInt(selectedObject.idUnidadDeMedida);
                        objProduct.pathSmallBitmap = storeImages + "productos/" + selectedObject.codigoBarras + ".png";
                        objProduct.path = objProduct.pathSmallBitmap;
                        objProduct.plugAndSell = false;
                        objProduct.idFabricante = ((selectedObject.idFabricante) ? selectedObject.idFabricante : "77");
                        console.log("objProduct Nuvo ", objProduct);

                        if (selectedObject.forzarPrecio)
                            objProduct.forzarPrecio = selectedObject.forzarPrecio;

                        if (selectedObject.productQuickSale)
                            objProduct.productQuickSale = true;

                        if (!selectedObject.forzarPrecio && selectedObject.precioVentaSugerido &&
                            selectedObject.precioVentaSugerido > 0 && !selectedObject.productQuickSale) {
                            objProduct.precioVenta = parseFloat(selectedObject.precioVentaSugerido) > 0 ? parseFloat(selectedObject.precioVentaSugerido) : 0;
                            objProduct.precioCompra = parseFloat(selectedObject.precioCompraSugerido) > 0 ? parseFloat(selectedObject.precioCompraSugerido) : 0;
                            objProduct.plugAndSell = true;
                        }

                        $scope.agregarProductoAlInventario(objProduct);
                        // $scope.agregarProductoVenta(objProduct);

                    }


                    setTimeout(function () {
                        $rootScope.objSearchResultSecond = [];
                        $rootScope.textSearchProduct = "";
                        $rootScope.msgRespSearchProd = "";
                        $rootScope.respSearchProductShow = false;
                    }, 200);

                } else {
                    selectedObject.isAgranel = (selectedObject.isAgranel == "true");
                    selectedObject.totalExistencia = selectedObject.numProdExistencia;
                    selectedObject.numProdExistencia = 1;
                    selectedObject.path = storeImages + selectedObject.smallImagePath;
                    selectedObject.profit = parseFloat(selectedObject.precioVenta) - parseFloat(selectedObject.precioCompra);


                    //console.log("Ya existe",selectedObject);
                    $scope.agregarProductoVenta(selectedObject, undefined, true);
                    /* Cierra la sección de búsqueda. */
                    setTimeout(function () {
                        $rootScope.buscar();
                    }, 200);
                }
            }, 200);

        }

        /**
         *	Limpiar producto a granel nuevo
         **/
        $scope.cleanModalBulkProductNew = function () {
            $scope.bulkProductNew = {};
        };


        /**
         *	Igualar valores del producto a granel.
         **/
        $scope.showBulkProductNew = function (objProduct) {
            $scope.getDescriptionMeasurementUnitsID(objProduct.idUnidadDeMedida);
            $scope.bulkProductNew = objProduct;
            if (!$scope.$$phase) $scope.$apply(); // try{$scope.$apply();}catch(err){}
            $scope.modalBulkProductNew();
        };


        /**
         *	Funciones para abrir y cerrar modal producto a granel
         **/

        $scope.modalBulkProductNew = function () {
            //$("#mp-pusher").removeAttr( 'style' );

            // var VarMpPusher = document.getElementById('mp-pusher');
            // VarMpPusher.style.cssText="";
            $rootScope.blockBackkeyDown = true;
            $rootScope.blockBackkeyDownAccion = 7;
            $('#modal-nuevo-producto-granel').modal('show').on('hidden.bs.modal', function () {
                if ($rootScope.blockBackkeyDownAccion != 3) {
                    $rootScope.blockBackkeyDown = false;
                }
                $scope.cleanModalBulkProductNew();
            });
        }

        $scope.modalBulkProductNewClose = function () {
            $('#modal-nuevo-producto-granel').modal('hide');
            //$("#mp-pusher").removeAttr( 'style' );

        }
        $rootScope.$on("CallModalBulkProductNewClose", function () {
            $scope.modalBulkProductNewClose();
        });

        $scope.bulkProductNewMeasurementUnits = "KG";
        $scope.getDescriptionMeasurementUnitsID = function (idUnidadDeMedida) {
            var bndUnits = false;
            for (var i = 0; i < $scope.units.length; i++) {
                if ($scope.units[i].id == idUnidadDeMedida) {
                    $scope.bulkProductNewMeasurementUnits = $scope.units[i].nombre;
                    bndUnits = true;
                }
            }
            if (!bndUnits) {
                if (dbSql != null) {
                    $scope.units = [];
                    var arrayColumns = ["*"];
                    var condition = "id = ?"; //AND age < ?
                    var arrayData = [idUnidadDeMedida];
                    var functionSuccess = function (tx, rs) {
                        if (rs.rows.length > 0) {
                            $scope.bulkProductNewMeasurementUnits = rs.rows.item(0).nombre;
                            if (!$scope.$$phase) $scope.$apply(); // try{$scope.$apply();}catch(err){}
                        }
                    };
                    dbSql.selectRows("tb_unidad_medida", arrayColumns, condition, arrayData, functionSuccess);
                }
            }
        }

        /**
         *	Boton aceptar en modal de nuevo producto a granel
         **/
        $scope.saveBulkProductNew = function () {
            document.activeElement.blur();
            var bndDatos = true;

            if (isNaN($scope.bulkProductNew.precioCompra) || $scope.bulkProductNew.precioCompra == "" || parseFloat($scope.bulkProductNew.precioCompra) < 0) {
                bndDatos = false;
            }
            if (isNaN($scope.bulkProductNew.precioVenta) || $scope.bulkProductNew.precioVenta == "" || parseFloat($scope.bulkProductNew.precioVenta) < 0) {
                bndDatos = false;
            }

            if (bndDatos) {
                if (parseFloat($scope.bulkProductNew.precioCompra) <= parseFloat($scope.bulkProductNew.precioVenta)) {
                    $scope.agregarProductoAlInventario($scope.bulkProductNew);
                    $scope.modalBulkProductNewClose();
                    // $rootScope.getBulkProductsFromInventory();
                } else {
                    $scope.errorShow(" <strong>¡Ups!</strong> El precio de Compra no puede ser mayor que el precio de Venta.");
                }
            } else {
                $scope.errorShow("Es necesario ingresar precios validos y mayores a 0");
            }
        }

        $scope.venta1 = [];
        $scope.venta2 = [];
        $scope.venta3 = [];
        $scope.total1 = 0;
        $scope.total2 = 0;
        $scope.total3 = 0;


        $scope.$watch('select_medidas', function (newVal, oldVal) {
            if ($scope.valor_medida != "")
                $scope.changeGranelValue();
        });
        //Cargar modalGranel
        $scope.loadModalGranel = function (producto) {
            $scope.showAumentar = false;
            $scope.select_medidas = "";
            $scope.valor_medida = "";
            $scope.imageBulkProduct = "";
            $scope.nameBulkProduct = "";
            $scope.valorCostoXmedida = "";
            $scope.productWithGranel = angular.copy(producto);
            $scope.imageBulkProduct = producto.path;
            $scope.nameBulkProduct = producto.nombre;
            if (!$scope.$$phase) $scope.$apply(); // try{$scope.$apply();}catch(err){}

            $scope.getUnitsBulkProduct(producto);
        }

        $scope.getUnitsBulkProduct = function (prod) {
            var idProd = prod.id;
            var unidadMedida = prod.idUnidadDeMedida;
            //console.log("getUnitsBulkProduct",idProd);
            if (dbSql != null) {
                $scope.units = [];
                // var arrayColumns=["*"];
                // var condition="id_ProductInventory = ?";//AND age < ?
                var arrayData = [idProd];


                var functionSuccess = function (tx, rs) {
                    if (rs.rows.length > 0) {
                        var bndSeleccionarMultiploUno = false;
                        for (var i = 0; i < rs.rows.length; i++) {
                            if (rs.rows.item(i).cantidad == 1) bndSeleccionarMultiploUno = true;

                            $scope.units.push(rs.rows.item(i));
                        }
                        if (!$scope.$$phase) $scope.$apply(); // try{$scope.$apply();}catch(err){}

                        if (bndSeleccionarMultiploUno)
                            setTimeout(function () {
                                $('#modal-granel #detail_product_unit').val("1").change();
                            }, 350);

                    } else {
                        var arrayData = [idProd, unidadMedida];
                        var functionSuccess2 = function (tx, rs) {
                            if (rs.rows.length > 0) {
                                var bndSeleccionarMultiploUno = false;
                                for (var i = 0; i < rs.rows.length; i++) {
                                    if (rs.rows.item(i).cantidad == 1) bndSeleccionarMultiploUno = true;

                                    $scope.units.push(rs.rows.item(i));
                                }
                                if (!$scope.$$phase) $scope.$apply(); // try{$scope.$apply();}catch(err){}

                                if (bndSeleccionarMultiploUno)
                                    setTimeout(function () {
                                        $('#modal-granel #detail_product_unit').val("1").change();
                                    }, 350);

                            } else {
                                $scope.getUnits();
                            }
                        };
                        //Obtener Kilos y Gramos
                        dbSql.makeInDB("SELECT PMU.id, ? as id_ProductInventory, PMU.idUM, PMU.idUM as relationalId, 1 as cantidad, unit.nombre,unit.descripcion FROM tb_granel_salida_vm PMU, tb_unidad_medida unit WHERE PMU.idUM = unit.id and unit.id in (?) GROUP BY PMU.idUM", arrayData, functionSuccess2);
                    }
                };
                dbSql.makeInDB("SELECT PMU.id, PMU.idProducto, PMU.idUM, PMU.idUM as relationalId, PMU.cantidad, unit.nombre, unit.descripcion FROM tb_granel_salida_vm PMU, tb_unidad_medida unit WHERE PMU.idUM = unit.id and replace(PMU.idProducto,'.0','') = replace(?,'.0','') ", arrayData, functionSuccess);
            }
        };

        $scope.cambioValorGranel = function (accion) {
            if (accion == "+") {

                if ($scope.valor_medida == "") {
                    $("#valor_medida").val(1).change();
                    // $scope.valor_medida = 1;
                } else {
                    $("#valor_medida").val($scope.valor_medida + 1).change();
                    // $scope.valor_medida = $scope.valor_medida + 1;
                }

            } else {
                if ($scope.valor_medida != "" && $scope.valor_medida > 0)
                    $("#valor_medida").val($scope.valor_medida - 1).change();

                // $scope.valor_medida = $scope.valor_medida - 1;
            }
            if (!$scope.$$phase) $scope.$apply(); // try{$scope.$apply();}catch(err){}
            navigator.vibrate(30);
        }

        $scope.changeGranelValue = function () {
            var valorGramage = $('#detail_product_unit option:selected').val(); //text();
            if (valorGramage != "") {
                $scope.showAumentar = true;
            } else {
                $scope.showAumentar = false;
            }
            if ($scope.productWithGranel) {
                if ($scope.productWithGranel.precioVenta > 0) {
                    if (!isNaN(valorGramage) && !isNaN($scope.productWithGranel.precioVenta) && !isNaN($scope.valor_medida)) {
                        //Calcular precio por deferentes tipos de granel
                        $scope.valorCostoXmedida = ($scope.productWithGranel.precioVenta * valorGramage * $scope.valor_medida);
                        //Calcular la cantidad a descontar
                        var stockDescount = $scope.valor_medida * valorGramage * 1000;
                        $scope.productInfoGranel = {
                            "precioVenta": $scope.valorCostoXmedida,
                            "stockDescount": stockDescount,
                            "numProdExistencia": $scope.valor_medida,
                            "descriptionGranel": $('#detail_product_unit option:selected').text(),
                            "rId": $('#detail_product_unit option:selected').attr("rId"),
                            "quantityGranel": valorGramage
                        };
                    } else {
                        $scope.valorCostoXmedida = 0;
                        $scope.productInfoGranel = null;
                    }
                } else {
                    //console.log("precio del producto de granel => ", $scope.productWithGranel.precioVenta);
                    $scope.errorShow(" <strong>¡Alerta!</strong> El precio de Venta del producto es 0. Modifica su precio en tu Inventario.");
                }

            } else {
                //console.log("$scope.changeGranelValue: Change ELSE");
            }
        }

        // Agreagar Productos a la venta activa, espera un objeto producto
        $scope.agregarProductoVenta = function (producto, notChangeModule, sumar, origen) {
            // alert("agregarProductoVenta");
            console.log("agregarProductoVenta: " + producto);
            if (!notChangeModule)
                $scope.changeActiveSection("libV");
            if (producto != null) {
                if (producto.isAgranel) {
                    $scope.loadModalGranel(producto);
                    $scope.modalGranel();
                } else {
                    console.log("agregarProductoVenta 2: " + producto + " " + sumar + " " + origen);
                    $scope.agregarProductoListaVenta(producto, sumar, origen);
                }
            }
        }

        $scope.agregarProductoVentaGranel = function (restar, origen) {
            if ($scope.productWithGranel != null) {
                if ($scope.valorCostoXmedida == "" || $scope.valorCostoXmedida == 0) {
                    $scope.errorShow(" <strong>¡Ups!</strong> El Total no puede ser $0");
                } else if ($rootScope.numberValidate($scope.valorCostoXmedida, true, false)) {
                    $scope.errorShow(" <strong>¡Ups!</strong> El Total no es una cantidad valida");
                } else {
                    for (var i = 0; i < $scope.units.length; i++) {
                        if ($scope.units[i].cantidad == 1) {
                            $scope.productInfoGranel.infoInventary = $scope.units[i];
                            break;
                        }
                    }
                    if (!$scope.productInfoGranel.infoInventary && $scope.productWithGranel.isAgranel) {
                        $scope.productInfoGranel.infoInventary = {
                            "id": 385,
                            "idProducto": 13612,
                            "idUM": 2,
                            "relationalId": 2,
                            "cantidad": 1,
                            "nombre": "KG",
                            "descripcion": "kilos"
                        };
                    }
                    //cambiar valores del producto granel
                    $scope.productWithGranel.precioVentaUnidad = $scope.productWithGranel.precioVenta;
                    $scope.productWithGranel.precioVenta = $scope.productInfoGranel.precioVenta;
                    $scope.productWithGranel.numProdExistencia = ($scope.productInfoGranel.numProdExistencia * $scope.productInfoGranel.quantityGranel);
                    // $scope.productWithGranel.stock = $scope.productInfoGranel.stock * $scope.productInfoGranel.quantityGranel;
                    if ($scope.productWithGranel.isAgranel) {
                        $scope.productWithGranel.descriptionGranel = parseFloat($scope.productWithGranel.numProdExistencia).toFixed(2) + " " + $scope.productInfoGranel.infoInventary.nombre;
                        $scope.productWithGranel.rId = $scope.productInfoGranel.infoInventary.relationalId;
                        $scope.productWithGranel.profit = $scope.productWithGranel.numProdExistencia == 0.25 ? ($scope.productWithGranel.profit / ($scope.productWithGranel.stockDescount / 1000)) * $scope.productInfoGranel.quantityGranel * $scope.productWithGranel.numProdExistencia : $scope.productWithGranel.profit * $scope.productInfoGranel.quantityGranel * $scope.productWithGranel.numProdExistencia; /////////
                    }

                    $scope.productWithGranel.stockDescount = $scope.productInfoGranel.stockDescount;
                    $scope.productWithGranel.precioCompra = $scope.productWithGranel.precioCompra * $scope.productInfoGranel.quantityGranel * $scope.productWithGranel.numProdExistencia; ///
                    //console.log("validate Profit",$scope.productWithGranel);
                    //Se envia toda la info de Granel

                    if ($scope.productWithGranel.isAgranel) {
                        $scope.productWithGranel.infoGranel = [];
                        $scope.productWithGranel.infoGranel.push({
                            descriptionGranel: $scope.productInfoGranel.infoInventary.nombre,
                            numProdExistencia: $scope.productWithGranel.numProdExistencia,
                            precioVenta: $scope.productInfoGranel.precioVenta,
                            quantityGranel: $scope.productInfoGranel.quantityGranel,
                            rId: $scope.productInfoGranel.infoInventary.relationalId,
                            stockDescount: $scope.productInfoGranel.stockDescount
                        });
                    }

                    if (typeof $scope.productInfoGranel.totalExistencia != "undefined" || $scope.productInfoGranel.totalExistencia != null) {
                        $scope.productWithGranel.totalExistencia = $scope.productInfoGranel.totalExistencia;
                    }
                    if (!$scope.$$phase) $scope.$apply();
                    $scope.agregarProductoListaVenta($scope.productWithGranel, (!restar == true), origen);
                    $scope.productWithGranel = null;
                    $scope.modalGranelClose();
                }
            }
        }
        $scope.agregarProductoListaVenta = function (producto, sumar, origen) {
            if (producto != null) {

                if ($scope.venta == 1) {
                    console.log("agregando venta 1");

                    console.log(JSON.stringify($scope.venta1) + ' ' + JSON.stringify(producto) + ' ' + sumar + ' ' + origen);
                    $scope.removeMultiProductos(producto, angular.copy($scope.venta1), 1, sumar, false, origen);
                } else if ($scope.venta == 2) {
                    console.log("agregando venta 2");

                    $scope.removeMultiProductos(producto, angular.copy($scope.venta2), 2, sumar, false, origen);
                } else {
                    console.log("agregando venta 3");

                    $scope.removeMultiProductos(producto, angular.copy($scope.venta3), 3, sumar, false, origen);
                }
                $("#spanVenta" + $scope.venta).trigger("click");
            }
        }
        $scope.noShowEdit = false;
        $scope.agregarProductoArrayVenta = function (producto, saleList, numSale, sumar, origen) {
            var existe = false;
            for (var i = saleList.length - 1; i >= 0; i--) {
                if (saleList[i].id == producto.id || (producto.statusMultiproduct && (producto.statusMultiproduct == "finished") && (producto.valuesOld.id == saleList[i].id))) {
                    existe = true;
                    if (!producto.isAgranel && !producto.productQuickSale) { //cuando es un producto normal y no es de venta rapida
                        if (sumar) {
                            if (saleList[i].newSalePrice != undefined && saleList[i].newSalePrice > 0) {
                                saleList[i].precioVenta = saleList[i].newSalePrice;
                            }
                            if (producto.statusMultiproduct && (producto.statusMultiproduct == "finished") && (producto.valuesOld.id == saleList[i].id)) {
                                if (typeof origen == "undefined" || origen == null || origen != "input") {
                                    producto.numProdExistencia += 1;
                                    //saleList[i].numProdExistencia = producto.valuesOld.cantidadPaquete * producto.numProdExistencia;
                                    saleList[i].numProdExistencia = producto.valuesOld.cantidadPaquete + saleList[i].numProdExistencia;
                                }

                            } else {
                                if (typeof origen == "undefined" || origen == null || origen != "input") {
                                    saleList[i].numProdExistencia += 1;
                                }
                            }
                            if ((
                                ((producto.precioCompra == 0 || producto.precioCompra == "0") && (producto.precioVenta == 0 || producto.precioVenta == "0")) ||
                                ($scope.salesConfig.validarExistenciaInventario && ((producto.totalExistencia == 0 || producto.totalExistencia == "0") || (producto.totalExistencia < saleList[i].numProdExistencia || producto.totalExistencia < saleList[i].cantidadProd)))
                            ) && !$scope.noShowEdit) {
                                $scope.errorShow("<strong>Edita tu inventario</strong> No cuentas con la cantidad que deseas vender.");
                                $scope.editProduct(numSale, saleList.length - 1, saleList[i]);


                            }
                        } else {
                            if (producto.statusMultiproduct && (producto.statusMultiproduct == "finished") && (producto.valuesOld.id == saleList[i].id)) {
                                if (typeof origen == "undefined" || origen == null || origen != "input") {
                                    producto.numProdExistencia -= 1;
                                    //saleList[i].numProdExistencia = producto.valuesOld.cantidadPaquete * producto.numProdExistencia;
                                    saleList[i].numProdExistencia = saleList[i].numProdExistencia - producto.valuesOld.cantidadPaquete;
                                }

                            } else {
                                if (saleList[i].newSalePrice != undefined && saleList[i].newSalePrice > 0) {
                                    saleList[i].precioVenta = saleList[i].newSalePrice;
                                }
                                saleList[i].numProdExistencia -= 1;
                            }
                        }
                        //   if (!$rootScope.isTPV && !$rootScope.isiOS) {
                        //           picker.updateTotalProducts(saleList[i].numProdExistencia, function(success) {
                        //                   console.log("success scan close sale", success);
                        //           }, function(err) {
                        //                   console.log("err scan close sale", err);
                        //           });
                        //   }
                    } else if (!producto.isAgranel && producto.productQuickSale) { // else if para cuando es un producto de venta rapida
                        if (sumar) {
                            if (saleList[i].precioVenta != producto.precioVenta || saleList[i].precioCompra != producto.precioCompra) {
                                saleList[i].precioVenta = (saleList[i].precioVenta * saleList[i].numProdExistencia) + producto.precioVenta;
                                saleList[i].precioCompra = (saleList[i].precioCompra * saleList[i].numProdExistencia) + producto.precioCompra;
                                saleList[i].profit = parseFloat(saleList[i].precioVenta - saleList[i].precioCompra).toFixed(2);
                                saleList[i].numProdExistencia = 1;
                            } else {
                                saleList[i].numProdExistencia += 1;
                            }
                        } else {
                            saleList[i].numProdExistencia -= 1;
                        }
                        //console.log("agergar productps");
                        //   if (!$rootScope.isTPV && !$rootScope.isiOS) {
                        //           picker.updateTotalProducts(saleList[i].numProdExistencia, function(success) {
                        //                   console.log("success scan close sale", success);
                        //           }, function(err) {
                        //                   console.log("err scan close sale", err);
                        //           });
                        //   }

                    } else { // else para cuando es un producto a granel
                        //Bandera si existe ya una medida igual
                        bndUnits = false;
                        for (var key in saleList[i].infoGranel) {
                            if (!saleList[i].infoGranel.hasOwnProperty(key)) continue;
                            if (saleList[i].infoGranel[key]["rId"] == producto.infoGranel[0].rId) {
                                bndUnits = true;
                                if (sumar) {

                                    if (producto.totalExistencia < saleList[i].stockDescount && !producto.isAgranel) {
                                        $scope.errorShow("<strong>Edita tu inventario</strong> No cuentas con la cantidad que deseas vender.");
                                        $scope.editProduct(numSale, saleList.length - 1, saleList[i]);
                                    }

                                    saleList[i].infoGranel[key]["precioVenta"] = saleList[i].infoGranel[key]["precioVenta"] + producto.infoGranel[0].precioVenta;
                                    saleList[i].infoGranel[key]["numProdExistencia"] = saleList[i].infoGranel[key]["numProdExistencia"] + producto.infoGranel[0].numProdExistencia;
                                    saleList[i].infoGranel[key]["stockDescount"] = saleList[i].infoGranel[key]["stockDescount"] + producto.infoGranel[0].stockDescount;
                                } else if (saleList[i].infoGranel[key]["numProdExistencia"] > producto.infoGranel[0].numProdExistencia) {
                                    saleList[i].infoGranel[key]["precioVenta"] = saleList[i].infoGranel[key]["precioVenta"] - producto.infoGranel[0].precioVenta;
                                    saleList[i].infoGranel[key]["numProdExistencia"] = saleList[i].infoGranel[key]["numProdExistencia"] - producto.infoGranel[0].numProdExistencia;
                                    saleList[i].infoGranel[key]["stockDescount"] = saleList[i].infoGranel[key]["stockDescount"] - producto.infoGranel[0].stockDescount;
                                }
                            }
                        }
                        if (!bndUnits) {
                            saleList[i].infoGranel.push(producto.infoGranel[0]);
                        }

                        //Generar Calculo de producto
                        var newSalePrice = 0;
                        // var newStock = 0;
                        var newDescriptionGranel = "";
                        var newStockDescount = 0;
                        var newRId = "";
                        for (var key in saleList[i].infoGranel) {
                            newSalePrice += saleList[i].infoGranel[key]["precioVenta"];
                            // newStock += saleList[i].infoGranel[key]["stock"];
                            newDescriptionGranel += saleList[i].infoGranel[key]["numProdExistencia"] + " " + saleList[i].infoGranel[key]["descriptionGranel"] + ", ";
                            newStockDescount += saleList[i].infoGranel[key]["stockDescount"];
                            newRId += saleList[i].infoGranel[key]["rId"] + ", ";
                        }
                        newDescriptionGranel = newDescriptionGranel.substring(0, newDescriptionGranel.length - 2);
                        newRId = newRId.substring(0, newRId.length - 2);

                        saleList[i].precioVenta = newSalePrice;
                        // saleList[i].stock=newStock;
                        saleList[i].descriptionGranel = newDescriptionGranel;
                        saleList[i].stockDescount = newStockDescount;
                        saleList[i].rId = newRId;
                        saleList[i].profit += producto.profit;
                        saleList[i].precioCompra += producto.precioCompra;
                        saleList[i].numProdExistencia += producto.numProdExistencia;

                    } //Fin IF GRANEL
                    break;
                }
            }; //Fin FOR

            if (!existe) {
                //if($scope.salesConfig.validarExistenciaInventario && producto.numProdExistencia > producto.totalExistencia){
                //    alert("El producto: " + producto.codigoBarras + ", no puede ser vendido en la cantidad: " + producto.numProdExistencia + ". Inventario: "+ producto.totalExistencia);
                //    return;
                //}

                saleList.push(angular.copy(producto));

                //Abrir la modal si no tiene precio.
                //SE AGREGA VALIDACION CUANDO SON PRODUCTOS GRANEL PARA QUE NO VALIDE EXISTENCIAS
                if ((
                    ((producto.precioCompra == 0 || producto.precioCompra == "0") && (producto.precioVenta == 0 || producto.precioVenta == "0")) ||
                    ($scope.salesConfig.validarExistenciaInventario && (producto.totalExistencia == 0 || producto.totalExistencia == "0") && !producto.isAgranel)
                ) && !$scope.noShowEdit) {
                    $scope.editProduct(numSale, saleList.length - 1, producto);
                }

                //Bajar el scroll de libreta de ventas
                setTimeout(function () {
                    var elementList = document.getElementsByClassName('venta_srcoll')[0];
                    if (elementList)
                        elementList.scrollTop = '9999';
                }, 500);
            }

            // console.log(producto.producto);
            if (numSale == 1) {
                $scope.total1 += producto.precioVenta;
                //validar picker de scanner
                //   if (!$rootScope.isTPV && !$rootScope.isiOS) {
                //       picker.updateTotalSale($scope.total1, function(success) {
                //           console.log("success scan close sale", success);
                //       }, function(err) {
                //           console.log("err scan close sale", err);
                //       });
                //   }

                console.log("venta1 ", $scope.total1);
            } else if (numSale == 2) {
                $scope.total2 += producto.precioVenta;
                //validar picker de scanner
                //   if (!$rootScope.isTPV && !$rootScope.isiOS) {
                //       picker.updateTotalSale($scope.total2);
                //   }
                console.log("venta1 ", $scope.total2);

            } else {
                $scope.total3 += producto.precioVenta;
                //validar picker de scanner
                //   if (!$rootScope.isTPV && !$rootScope.isiOS) {
                //       picker.updateTotalSale($scope.total3);
                //   }
                console.log("venta1 ", $scope.total3);

            }

            $scope.searchOffer(saleList, numSale);

            // try{$scope.$apply();}catch(err){}
            if (!$scope.$$phase) $scope.$apply();

            //ENVIO DE BUSQUEDA Ofertas

        }

        /**
         *	Proceso para multi Producto
         **/

        $scope.arrayObjectIndexOf = function (array, property, valueProperty, firstResult = false) {
            var arrayCoincidencias = [];
            for (var i = 0, leng = array.length; i < leng; i++) {
                if (typeof array.item == "undefined") {
                    array.item = function (i) {
                        return this[i];
                    }
                }
                if (String(array.item(i)[property]) === String(valueProperty)) {
                    if (firstResult) {
                        return i;
                    } else {
                        arrayCoincidencias.push(i);
                    }
                }
                //else{arrayCoincidencias.push(-1);} //return i;
            }
            // return -1;
            return arrayCoincidencias;
        };

        /**
         * Abre la modal del detalle de descuento.
         * @author esuarez
         */
        $scope.openModalDetalleDescuento = function (ofertas) {
            $scope.ofertasObj = ofertas;
            $('#modal-detalle-descuento').modal('show').on('hidden.bs.modal', function () { });
        };

        $rootScope.descuentoOferta1 = null;
        $rootScope.descuentoOferta2 = null;
        $rootScope.descuentoOferta3 = null;

        var descuento_ofert = "";

        $scope.searchOffer = function (arrayVenta, numSale) {

            // $scope.juntarMismosProductos(arrayVenta);
            for (var i = 0; i < arrayVenta.length; i++) {
                for (var j = 0; j < arrayVenta.length; j++) {
                    if (j > i && arrayVenta[i].id == arrayVenta[j].id && arrayVenta[i].statusMultiproduct != "delete") {
                        arrayVenta[j].numProdExistencia += arrayVenta[i].numProdExistencia;
                        arrayVenta[i].statusMultiproduct = "delete";
                        break;
                    }
                }
            }

            for (var i = 0, leng = arrayVenta.length; i < leng; i++) {
                var objectArray = arrayVenta[i];

                if (objectArray && objectArray.statusMultiproduct && objectArray.statusMultiproduct == "delete") {
                    // arrayIndexofArray.push(i);
                    arrayVenta.splice(i, 1);
                    i--; leng--;
                }
            }
            /*arrayVenta = [{codigoBarras:"123",precioVenta:12,hasOffer:true,numProdExistencia:2},
            {codigoBarras:"1234",precioVenta:13,hasOffer:true,numProdExistencia:3},
            {codigoBarras:"123",precioVenta:14,hasOffer:false,numProdExistencia:4},
            {codigoBarras:"1234",precioVenta:15,hasOffer:false,numProdExistencia:5}
            ];*/

            //console.log('searchOffer', arrayVenta);

            // Remueve las ofertas.
            if (arrayVenta.length < 1) {
                if (numSale == 1) {
                    $scope.ofertas1 = null;
                    $scope.total1 = 0;
                } else if (numSale == 2) {
                    $scope.ofertas2 = null;
                    $scope.total2 = 0;
                } else {
                    $scope.ofertas3 = null;
                    $scope.total3 = 0;
                }

                return;
            }

            //if (!$scope.$$phase) $scope.$apply();

            //buscar ofertas antes de buscar paquetes
            PluginOfertas.getOfferList(arrayVenta, function (salesJson) {
                //console.log('salesJson', salesJson);

                var salesObj = JSON.parse(salesJson);
                descuento_ofert = JSON.parse(salesJson);
                //console.log('salesObj', salesObj);
                //console.log('salesJson',JSON.stringify(JSON.stringify(salesObj)));

                var arrayVentas2 = salesObj.productoVentasList;
                $scope.ofertas = salesObj.promotionBeanList;

                var arrayVentaAux = [];
                var productosVentas = arrayVentas2;
                for (var i = 0; i < productosVentas.length; i++) {
                    if (productosVentas[i].producto.hasOffer && productosVentas[i].producto.aplicarPrecioOferta) {
                        productosVentas[i].producto.precioVenta = productosVentas[i].producto.precioOferta;
                        productosVentas[i].producto.descuento = parseFloat(productosVentas[i].producto.descuento).toFixed(2);
                    }
                    arrayVentaAux.push(productosVentas[i].producto);
                }

                for (var i = 0; i < arrayVentaAux.length; i++) {
                    for (var j = 0; j < arrayVenta.length; j++) {
                        if (arrayVentaAux[i].id == arrayVenta[j].id) {
                            for (var key in arrayVenta[j]) {
                                if (key != "productoAsociado" && arrayVentaAux[i][key] === undefined || arrayVentaAux[i][key] === null) {
                                    arrayVentaAux[i][key] = arrayVenta[j][key];
                                }
                            }
                            break;
                        }
                    }
                }

                var arrayListTemp = [];
                for (var i = 0; i < arrayVentaAux.length; i++) {
                    var bnd = true;
                    var countIndex = null;
                    for (var a = 0; a < arrayListTemp.length; a++) {
                        if (arrayListTemp[a].codigoBarras == arrayVentaAux[i].codigoBarras) {
                            if (arrayListTemp[a].productoAsociado && arrayVentaAux[i].productoAsociado && arrayListTemp[a].productoAsociado.idOferta == arrayVentaAux[i].productoAsociado.idOferta) {
                                bnd = false;
                                countIndex = a;
                                break;
                            }
                        }
                    }
                    if (bnd) {
                        arrayListTemp.push(angular.copy(arrayVentaAux[i]));
                    } else {
                        arrayListTemp[countIndex].numProdExistencia = arrayListTemp[countIndex].numProdExistencia + arrayVentaAux[i].numProdExistencia;
                    }
                }
                //agrupar correctamente los productos por odps

                var listNewArrayOffer = [];
                for (var i = arrayVentaAux.length - 1; i >= 0; i--) {
                    var prodTemp = arrayVentaAux[i];
                    if (prodTemp.hasOffer) {
                        var bndAdd = true;
                        var indexUpdate = null;
                        for (var a = 0; a < listNewArrayOffer.length; a++) {
                            if (listNewArrayOffer[a].id == prodTemp.id && listNewArrayOffer[a].productoAsociado.odp == prodTemp.productoAsociado.odp) {
                                bndAdd = false;
                                indexUpdate = a;
                                break;
                            }
                        }
                        if (bndAdd) {
                            listNewArrayOffer.push(prodTemp);
                        } else {
                            listNewArrayOffer[indexUpdate].numProdExistencia = listNewArrayOffer[indexUpdate].numProdExistencia + prodTemp.numProdExistencia;
                            listNewArrayOffer[indexUpdate].descuento = parseFloat(listNewArrayOffer[indexUpdate].descuento) + parseFloat(prodTemp.descuento);
                        }
                    }
                }
                if ($scope.venta == 1) {
                    $scope.productoOfertas1 = listNewArrayOffer;
                } else if ($scope.venta == 2) {
                    $scope.productoOfertas2 = listNewArrayOffer;
                } else {
                    $scope.productoOfertas3 = listNewArrayOffer;
                }
                arrayVenta = arrayListTemp; //arrayVentaAux;

                console.log('actualizando ofertas');
                // Agrega el objeto de promociones a las ventas.
                if (numSale == 1) {
                    //$scope.venta1.ofertas = salesObj;
                    $scope.ofertas1 = salesObj
                } else if (numSale == 2) {
                    //$scope.venta2.ofertas = salesObj;
                    $scope.ofertas2 = salesObj
                } else {
                    //$scope.venta3.ofertas = salesObj;
                    $scope.ofertas3 = salesObj
                }

                //Agregar Datos Paquete
                $.each(arrayVenta, function (index, value) {
                    var indexPaquetes = $scope.arrayObjectIndexOf($rootScope.arrayMultiProducto, "idProdPqt", value.id);
                    if (indexPaquetes.length > 0) {
                        value.viewPaquete = true;
                        value.dataPaquete = [];
                        $.each(indexPaquetes, function (index2, value2) {
                            value.dataPaquete.push($rootScope.arrayMultiProducto[value2]);
                        });
                    } else if (!value.valuesOld) {
                        value.viewPaquete = false;
                        value.dataPaquete = [];
                    }
                });
                //Buscar paquetes de productos
                $scope.searchMultiProducto(arrayVenta, numSale, salesObj);
            });
        };


        /*
         *	Buscar paquetes de productos
         */

        $scope.searchMultiProducto = function (arrayVenta, numSale, salesObj, indexOfRestante) {
            var bndFinish = true;
            var newSalePrice = 0;
            if (bndFinish) {
                //Eliminar los objetos en existencia en cero.
                for (var i = 0, leng = arrayVenta.length; i < leng; i++) {
                    var objectArray = arrayVenta[i];
                    if (!objectArray.isAgranel) {
                        newSalePrice += objectArray.precioVenta * objectArray.numProdExistencia;
                    }
                    else {
                        newSalePrice += objectArray.precioVenta;
                    }
                    if (objectArray && objectArray.statusMultiproduct && objectArray.statusMultiproduct == "processed") {
                        delete arrayVenta[i].statusMultiproduct;
                        // arrayIndexofItem.push(i);
                    } else if (objectArray && objectArray.statusMultiproduct && objectArray.statusMultiproduct == "delete") {
                        // arrayIndexofArray.push(i);
                        if (!objectArray.isAgranel) {
                            newSalePrice -= objectArray.precioVenta * objectArray.numProdExistencia;
                        }
                        else {
                            newSalePrice -= objectArray.precioVenta;
                        }
                        arrayVenta.splice(i, 1);
                        i--; leng--;
                    }
                }

                var descuento = (salesObj === null || salesObj === undefined) ? 0.00 : salesObj.totalDicount;

                if (numSale == 1) {
                    $scope.venta1 = arrayVenta;
                    $scope.total1 = newSalePrice - descuento;
                    if (salesObj.promotionBeanList) {
                        $rootScope.descuentoOferta1 = salesObj.promotionBeanList;
                    }

                } else if (numSale == 2) {
                    //var descuento = (salesObj === null || salesObj === undefined) ? 0.00 : salesObj.totalDicount;                
                    $scope.venta2 = arrayVenta;
                    $scope.total2 = newSalePrice - descuento;
                    if (salesObj.promotionBeanList) {
                        $rootScope.descuentoOferta2 = salesObj.promotionBeanList;
                    }

                } else {
                    //var descuento = (salesObj === null || salesObj === undefined) ? 0.00 : salesObj.totalDicount;                
                    $scope.venta3 = arrayVenta;
                    $scope.total3 = newSalePrice - descuento;
                    if (salesObj.promotionBeanList) {
                        $rootScope.descuentoOferta3 = salesObj.promotionBeanList;
                    }
                }
                if (!$scope.$$phase) $scope.$apply(); // try{$scope.$apply();}catch(err){}
            }

            $scope.showInLed();
        };

        /*
        * Funcion para cambiar el select de paquetes
        */
        $scope.cambioPaquete = function (obj, numVenta) {
            if (obj.value != "") {
                if (numVenta == 1) {
                    var idPaqueteSelect = $scope.arrayObjectIndexOf($scope.venta1[obj.dataset.id].dataPaquete, "id", parseInt(obj.value), true);
                    $scope.venta1[obj.dataset.id].selectUnidadPaquete = $scope.venta1[obj.dataset.id].dataPaquete[idPaqueteSelect];
                    $scope.venta1[obj.dataset.id].cantidadProd = $scope.venta1[obj.dataset.id].numProdExistencia * $scope.venta1[obj.dataset.id].dataPaquete[idPaqueteSelect].cantidad;
                    //$scope.sumaRestaCantidad($scope.venta1[obj.dataset.id], true,'selectorPaquete');

                    var respIndexOf = [];
                    if ($scope.venta1[obj.dataset.id].valuesOld) {
                        respIndexOf = $scope.arrayObjectIndexOf($rootScope.arrayMultiProducto, "idProdPqt", $scope.venta1[obj.dataset.id].valuesOld.id);
                    } else {
                        respIndexOf = $scope.arrayObjectIndexOf($rootScope.arrayMultiProducto, "idProdPqt", $scope.venta1[obj.dataset.id].id);
                    }

                    if (respIndexOf.length > 0) {
                        $scope.processMultiProducto($scope.venta1, obj.dataset.id, respIndexOf, numVenta, descuento_ofert, $scope.venta1[obj.dataset.id].dataPaquete[idPaqueteSelect].id);
                    }
                }

                if (numVenta == 2) {
                    var idPaqueteSelect = $scope.arrayObjectIndexOf($scope.venta2[obj.dataset.id].dataPaquete, "id", parseInt(obj.value));
                    $scope.venta2[obj.dataset.id].selectUnidadPaquete = $scope.venta2[obj.dataset.id].dataPaquete[idPaqueteSelect];
                    $scope.venta2[obj.dataset.id].cantidadProd = $scope.venta2[obj.dataset.id].numProdExistencia * $scope.venta2[obj.dataset.id].dataPaquete[idPaqueteSelect].cantidad;
                    //$scope.sumaRestaCantidad($scope.venta2[obj.dataset.id], true,'selectorPaquete');

                    var respIndexOf = [];
                    if ($scope.venta2[obj.dataset.id].valuesOld) {
                        respIndexOf = $scope.arrayObjectIndexOf($rootScope.arrayMultiProducto, "idProdPqt", $scope.venta2[obj.dataset.id].valuesOld.id);
                    } else {
                        respIndexOf = $scope.arrayObjectIndexOf($rootScope.arrayMultiProducto, "idProdPqt", $scope.venta2[obj.dataset.id].id);
                    }
                    if (respIndexOf.length > 0) {
                        $scope.processMultiProducto($scope.venta2, obj.dataset.id, respIndexOf, numVenta, descuento_ofert, $scope.venta2[obj.dataset.id].dataPaquete[idPaqueteSelect].id);
                    }

                }
            } else {
                if (numVenta == 1) {
                    var productProccess = false;
                    for (var i = 0, leng = $scope.venta1.length; i < leng; i++) {
                        if (i != obj.dataset.id) {
                            if ($scope.venta1[obj.dataset.id].valuesOld.id == $scope.venta1[i].id) {
                                $scope.venta1[i].numProdExistencia = $scope.venta1[i].numProdExistencia + $scope.venta1[obj.dataset.id].numProdExistencia;
                                $scope.venta1[obj.dataset.id].statusMultiproduct = "delete";
                                productProccess = true;
                            }
                        }
                    }
                    if (!productProccess) {
                        $scope.venta1[obj.dataset.id].id = $scope.venta1[obj.dataset.id].valuesOld.id;
                        $scope.venta1[obj.dataset.id].nombre = $scope.venta1[obj.dataset.id].valuesOld.nombre;
                        // objectMultiProd.descripcion = objectMultiProd.valuesOld.descripcion;
                        $scope.venta1[obj.dataset.id].precioVenta = $scope.venta1[obj.dataset.id].valuesOld.precioVenta;
                        $scope.venta1[obj.dataset.id].cantidadProd = 0;
                        delete $scope.venta1[obj.dataset.id].statusMultiproduct;
                        delete $scope.venta1[obj.dataset.id].valuesOld;
                        delete $scope.venta1[obj.dataset.id].selectUnidadPaquete;
                    }
                    $scope.searchOffer($scope.venta1, numVenta);
                } else if (numVenta == 2) {
                    var productProccess = false;
                    for (var i = 0, leng = $scope.venta2.length; i < leng; i++) {
                        if (i != obj.dataset.id) {
                            if ($scope.venta2[obj.dataset.id].valuesOld.id == $scope.venta2[i].id) {
                                $scope.venta2[i].numProdExistencia = $scope.venta2[i].numProdExistencia + $scope.venta2[obj.dataset.id].numProdExistencia;
                                $scope.venta2[obj.dataset.id].statusMultiproduct = "delete";
                                productProccess = true;
                            }
                        }
                    }
                    if (!productProccess) {
                        $scope.venta2[obj.dataset.id].id = $scope.venta2[obj.dataset.id].valuesOld.id;
                        $scope.venta2[obj.dataset.id].nombre = $scope.venta2[obj.dataset.id].valuesOld.nombre;
                        // objectMultiProd.descripcion = objectMultiProd.valuesOld.descripcion;
                        $scope.venta2[obj.dataset.id].precioVenta = $scope.venta2[obj.dataset.id].valuesOld.precioVenta;
                        $scope.venta2[obj.dataset.id].cantidadProd = 0;
                        delete $scope.venta2[obj.dataset.id].statusMultiproduct;
                        delete $scope.venta2[obj.dataset.id].valuesOld;
                        delete $scope.venta2[obj.dataset.id].selectUnidadPaquete;
                        //$scope.searchMultiProducto($scope.venta2, numVenta, descuento_ofert);
                    }
                    $scope.searchOffer($scope.venta2, numVenta);
                }
            }
        }

        //Impresion de total en pantalla led, TPV
        $scope.showInLed = function () {
            if ($rootScope.isTPV) {
                switch ($scope.venta) {
                    case 1:
                        {
                            //PluginPuertosTPV.showInLed($scope.total1);
                            break;
                        }
                    case 2:
                        {
                            //PluginPuertosTPV.showInLed($scope.total2);
                            break;
                        }
                    case 3:
                        {
                            //PluginPuertosTPV.showInLed($scope.total3);
                            break;
                        }
                }
            }
        };

        $scope.imprimirTicket = function () {
            $('#modal-imprimir').modal('hide');
            if ($rootScope.isTPV) {//IMPLEMENTACION DE TPV NARANJA
                $printService.imprimirTicketTPV($scope.ventaImprimir.fecha, $scope.ventaImprimir.id, $scope.nombreMacario, $scope.ventaParaImprimir, $scope.ticketVenta, $scope.ofertas, $scope.clienteSeleccionado).then(
                    function (res) {
                        $scope.ventaParaImprimir = {};
                        $scope.ticketVenta = {};
                        console.log("Ticket: " + res);
                    }, function (err) {
                        $scope.ventaParaImprimir = {};
                        $scope.ticketVenta = {};
                        console.error(err);
                    }).catch(function (error) {
                        $scope.ventaParaImprimir = {};
                        $scope.ticketVenta = {};
                        console.error("No fue posible conectar la impresora: " + error);
                    });
            } else if (printer.available) {//IMPLEMENTACION BLUETOOTH
                $printService.imprimirTicketBluetooth($scope.ventaImprimir.fecha, $scope.ventaImprimir.id, $scope.nombreMacario, $scope.ventaParaImprimir, $scope.ticketVenta, $scope.ofertas, $scope.clienteSeleccionado).then(
                    function (res) {
                        $scope.ventaParaImprimir = {};
                        $scope.ticketVenta = {};
                        console.log("Ticket: " + res);
                    }, function (err) {
                        $scope.ventaParaImprimir = {};
                        $scope.ticketVenta = {};
                        console.error(err);
                    }).catch(function (error) {
                        $scope.ventaParaImprimir = {};
                        $scope.ticketVenta = {};
                        console.error("No fue posible conectar la impresora: " + error);
                    });
            } else if ($rootScope.isTPVSmartPOS) {//IMPLEMENTACION BLUETOOTH
                $rootScope.modal_printingTPV();
                $printService.imprimirTicketSmartPOS($scope.ventaImprimir.fecha, $scope.ventaImprimir.id, $scope.nombreMacario, $scope.ventaParaImprimir, $scope.ticketVenta, $scope.ofertas, $scope.clienteSeleccionado).then(
                    function (res) {
                        $scope.ventaParaImprimir = {};
                        $scope.ticketVenta = {};
                        console.log("Ticket: " + res);
                        $rootScope.closeModal_printingTPV();
                    }, function (err) {
                        $scope.ventaParaImprimir = {};
                        $scope.ticketVenta = {};
                        console.error(err);
                        $rootScope.closeModal_printingTPV(err);
                    }).catch(function (error) {
                        $scope.ventaParaImprimir = {};
                        $scope.ticketVenta = {};
                        console.error("No fue posible conectar la impresora: " + error);
                        $rootScope.closeModal_printingTPV(error);
                    });
            }
        };

        $scope.imprimirVoucherQpay = function (firmaFlag = false) {
            if ($rootScope.isTPV) {//IMPLEMENTACION DE TPV NARANJA
                $printService.imprimirVoucherQpay($scope.ticketInfo, $rootScope.nombreMacario, $scope.transaccionQpay, $scope.montoQPS, firmaFlag).then(
                    function (res) {
                        console.log("Ticket: " + res);
                        if (!firmaFlag)
                            $scope.openModalTicketTPVqpay();
                    }, function (err) {
                        console.error(err);
                    }).catch(function (error) {
                        console.error("No fue posible conectar la impresora: " + error);
                    });
            } else if (printer.available) {//IMPLEMENTACION BLUETOOTH
                $scope.imprimirVoucherQpayBluetooth(false);
            }
            else if ($rootScope.isTPVSmartPOS) {//IMPLEMENTACION BLUETOOTH
                $scope.imprimirVoucherQpaySmartPOS(false);
            }

        };

        $scope.imprimirVoucherQpayBluetooth = function (firmaFlag = false) {
            $printService.imprimirVoucherQpayBluetooth($scope.ticketInfo, $rootScope.nombreMacario, $scope.transaccionQpay, $scope.montoQPS, firmaFlag).then(
                function (res) {
                    console.log("Ticket: " + res);
                    if (!firmaFlag)
                        $scope.openModalTicketTPVqpay();
                }, function (err) {
                    console.error(err);
                }).catch(function (error) {
                    console.error("No fue posible conectar la impresora: " + error);
                });
        };

        $scope.imprimirVoucherQpaySmartPOS = function (firmaFlag = false) {
            $rootScope.modal_printingTPV();
            $printService.imprimirVoucherQpaySmartPOS($scope.ticketInfo, $rootScope.nombreMacario, $scope.transaccionQpay, $scope.montoQPS, firmaFlag).then(
                function (res) {
                    console.log("Ticket: " + res);
                    $rootScope.closeModal_printingTPV();
                    if (!firmaFlag)
                        $scope.openModalTicketTPVqpay();
                }, function (err) {
                    console.error(err);
                    $rootScope.closeModal_printingTPV(err);
                }).catch(function (error) {
                    console.error("No fue posible conectar la impresora: " + error);
                    $rootScope.closeModal_printingTPV(error);
                });
        };

        $scope.imprimirTicketQpay = function () {
            $('#modal-imprimirQpay').modal('hide');
            if ($rootScope.isTPV) {//IMPLEMENTACION DE TPV NARANJA
                $scope.imprimirTicketTPVqpay();
            } else if (printer.available) {//IMPLEMENTACION BLUETOOTH
                $scope.imprimirTicketQpayBluetooth();
            }
            else if ($rootScope.isTPVSmartPOS) {//IMPLEMENTACION BLUETOOTH
                $scope.imprimirTicketQpaySmartPOS();
            }
        };

        $scope.imprimirTicketTPVqpay = function () {
            $printService.imprimirTicketTPVqpay($scope.ventaImprimir.fecha, $scope.ventaImprimir.id, $scope.nombreMacario, $scope.ventaParaImprimir, $scope.ticketVenta, $scope.ticketInfo, $scope.infoTicketQpay, $scope.ofertas).then(
                function (res) {
                    $scope.ventaParaImprimir = {};
                    $scope.ticketVenta = {};
                    console.log("Ticket: " + res);
                }, function (err) {
                    $scope.ventaParaImprimir = {};
                    $scope.ticketVenta = {};
                    console.error(err);
                }).catch(function (error) {
                    $scope.ventaParaImprimir = {};
                    $scope.ticketVenta = {};
                    console.error("No fue posible conectar la impresora: " + error);
                });
        };

        $scope.imprimirTicketQpayBluetooth = function () {
            $printService.imprimirTicketBluetoothQpay($scope.ventaImprimir.fecha, $scope.ventaImprimir.id, $scope.nombreMacario, $scope.ventaParaImprimir, $scope.ticketVenta, $scope.ticketInfo, $scope.infoTicketQpay, $scope.ofertas).then(
                function (res) {
                    $scope.ventaParaImprimir = {};
                    $scope.ticketVenta = {};
                    console.log("Ticket: " + res);
                }, function (err) {
                    $scope.ventaParaImprimir = {};
                    $scope.ticketVenta = {};
                    console.error(err);
                }).catch(function (error) {
                    $scope.ventaParaImprimir = {};
                    $scope.ticketVenta = {};
                    console.error("No fue posible conectar la impresora: " + error);
                });
        };

        $scope.imprimirTicketQpaySmartPOS = function () {
            $rootScope.modal_printingTPV();
            $printService.imprimirTicketSmartPOSQpay($scope.ventaImprimir.fecha, $scope.ventaImprimir.id, $scope.nombreMacario, $scope.ventaParaImprimir, $scope.ticketVenta, $scope.ticketInfo, $scope.infoTicketQpay, $scope.ofertas).then(
                function (res) {
                    $scope.ventaParaImprimir = {};
                    $scope.ticketVenta = {};
                    $rootScope.closeModal_printingTPV();
                    console.log("Ticket: " + res);
                }, function (err) {
                    $scope.ventaParaImprimir = {};
                    $scope.ticketVenta = {};
                    $rootScope.closeModal_printingTPV(err);
                    console.error(err);
                }).catch(function (error) {
                    $scope.ventaParaImprimir = {};
                    $scope.ticketVenta = {};
                    $rootScope.closeModal_printingTPV(error);
                    console.error("No fue posible conectar la impresora: " + error);
                });
        };

        $scope.processMultiProducto = function (arrayVenta, idProd, ArrayRespIndexOf, numSale, salesObj, idPqt) {
            var respIndexOf = -1;
            var bndCantidad = -1;
            var processedRespIndexOf = null;

            for (var i = 0, leng = ArrayRespIndexOf.length; i < leng; i++) {
                if (bndCantidad < $rootScope.arrayMultiProducto[ArrayRespIndexOf[i]].cantidad) {
                    if (idPqt == $rootScope.arrayMultiProducto[ArrayRespIndexOf[i]].id) {
                        bndCantidad = $rootScope.arrayMultiProducto[ArrayRespIndexOf[i]].cantidad;
                        respIndexOf = ArrayRespIndexOf[i];
                        processedRespIndexOf = i;
                    }
                }
            }
            ArrayRespIndexOf.splice(processedRespIndexOf, 1);
            // validar si se cumple la cantidad
            //console.log("ENTROOOO"+$rootScope.arrayMultiProducto[respIndexOf].cantidad);
            //if(arrayVenta[idProd].numProdExistencia >= $rootScope.arrayMultiProducto[respIndexOf].cantidad){//&& !arrayVenta[idProd].hasOffer
            //if($scope.changePack){
            arrayVenta[idProd].selectUnidadPaquete = "";
            //Validar acción dependiendo de los campos guardados
            var condition = "id = ? and isMultiprod = 1 ";
            var arrayData = [String($rootScope.arrayMultiProducto[respIndexOf].id)];
            var functionSuccess = function (tx, rs) {
                if (0 < rs.rows.length) {
                    //console.log("ENTROOOO");
                    if (rs.rows.item(0)) {
                        for (var i = 0, leng = arrayVenta.length; i < leng; i++) {
                            if (arrayVenta[i].valuesOld && i != idProd) {
                                if (idPqt == arrayVenta[i].id) {
                                    arrayVenta[i].cantidadProd = arrayVenta[i].cantidadProd + arrayVenta[idProd].cantidadProd;
                                    arrayVenta[i].numProdExistencia = arrayVenta[i].numProdExistencia + arrayVenta[idProd].numProdExistencia;
                                    arrayVenta[idProd].statusMultiproduct = "delete";
                                    idProd = i;
                                }
                            }
                        }
                        // validar si se cambia el precio
                        //if(rs.rows.item(0).precioVenta && rs.rows.item(0).precioVenta != 0){
                        arrayVenta[idProd].selectUnidadPaquete = $rootScope.arrayMultiProducto[respIndexOf];

                        if (arrayVenta[idProd].valuesOld) {
                            var precioVentaPaquete = (rs.rows.item(0).precioVenta) ? rs.rows.item(0).precioVenta : (arrayVenta[idProd].valuesOld.precioVenta * $rootScope.arrayMultiProducto[respIndexOf].cantidad);
                        } else if (arrayVenta[idProd].hasOffer) {
                            //var precioVentaPaquete = arrayVenta[idProd].precioVenta * $rootScope.arrayMultiProducto[respIndexOf].cantidad;
                            for (var i = 0, leng = descuento_ofert.productoVentasList.length; i < leng; i++) {
                                if (descuento_ofert.productoVentasList[i].producto.id == arrayVenta[idProd].id) {
                                    arrayVenta[i].precioVenta = descuento_ofert.productoVentasList[i].producto.precioVenta;
                                    var precioVentaPaquete = arrayVenta[idProd].precioVenta * $rootScope.arrayMultiProducto[respIndexOf].cantidad;
                                    break;
                                }
                            }
                        } else {
                            var precioVentaPaquete = (rs.rows.item(0).precioVenta) ? rs.rows.item(0).precioVenta : (arrayVenta[idProd].precioVenta * $rootScope.arrayMultiProducto[respIndexOf].cantidad);
                        }


                        var precioUnitario = (precioVentaPaquete) / parseFloat($rootScope.arrayMultiProducto[respIndexOf].cantidad);
                        var temProd = angular.copy(arrayVenta[idProd]);
                        temProd.id = rs.rows.item(0).id;
                        temProd.nombre = rs.rows.item(0).nombre;
                        // temProd.descripcion = rs.rows.item(0).nombre;
                        var totalPaquetes = parseInt(arrayVenta[idProd].numProdExistencia);
                        var totalProductosRestantes = arrayVenta[idProd].numProdExistencia - (totalPaquetes * $rootScope.arrayMultiProducto[respIndexOf].cantidad);
                        temProd.numProdExistencia = totalPaquetes;
                        temProd.precioVenta = precioVentaPaquete;
                        console.log("ISOFERTA", rs.rows.item(0).isOferta);
                        temProd.retos = arrayVenta[idProd].retos;
                        temProd.isOferta = rs.rows.item(0).isOferta;
                        temProd.hasOffer = false;
                        delete temProd.descuento;
                        delete temProd.aplicarDescuento;
                        delete temProd.aplicarPrecioOferta;
                        delete temProd.precioOferta;
                        if (!temProd.valuesOld) {
                            temProd.valuesOld = {
                                id: arrayVenta[idProd].id,
                                idPaquete: rs.rows.item(0).id,
                                nombre: arrayVenta[idProd].nombre,
                                precioUnitario: precioUnitario,
                                precioVenta: arrayVenta[idProd].precioVenta,
                                cantidadPaquete: $rootScope.arrayMultiProducto[respIndexOf].cantidad
                            }
                        }
                        else {
                            temProd.valuesOld.idPaquete = $rootScope.arrayMultiProducto[respIndexOf].id;
                            temProd.valuesOld.cantidadPaquete = $rootScope.arrayMultiProducto[respIndexOf].cantidad;
                        }
                        temProd.statusMultiproduct = "finished";
                        arrayVenta.push(temProd);

                        if (totalProductosRestantes > 0) {
                            arrayVenta[idProd].numProdExistencia = totalProductosRestantes;
                            arrayVenta[idProd].selectUnidadPaquete = "";
                            if (ArrayRespIndexOf.length == 0)
                                arrayVenta[idProd].statusMultiproduct = "processed";
                        } else {
                            // delete arrayVenta[idProd];
                            arrayVenta[idProd].statusMultiproduct = "delete";
                        }
                        if (!$scope.$$phase) $scope.$apply();
                        //console.log("Venta Actual:",arrayVenta);
                        $scope.searchOffer(arrayVenta, numSale);
                        //$scope.searchMultiProducto(arrayVenta, numSale, salesObj);
                        //TODO se comenta no es necesario ya esta parte
                        //}else{
                        //	Este caso no cambian precios
                        //	console.log("No se cambian precios");
                        //	if(ArrayRespIndexOf.length == 0)
                        //		arrayVenta[idProd].statusMultiproduct = "processed";
                        //	$scope.searchMultiProducto(arrayVenta, numSale, salesObj, ArrayRespIndexOf);
                        //}
                    } else {
                        //No se encontro multiproducto en la tabla de inventario
                        arrayVenta[idProd].statusMultiproduct = "processed";
                    }
                }
            }
            dbSql.selectRows("tb_productos", ["*"], condition, arrayData, functionSuccess, function () {
                console.log("No existe registro en inventario del producto buscado....");
            });
            /*}else{
                console.log("No se cumple la cantidad de piezas"+ArrayRespIndexOf.length);
                if(ArrayRespIndexOf.length == 0)
                    arrayVenta[idProd].statusMultiproduct = "processed";
    
                $scope.searchMultiProducto(arrayVenta, numSale, salesObj, ArrayRespIndexOf);
            }*/
        };

        $scope.removeMultiProductos = function (producto, arrayVenta, numSale, sumar, flagOffer, origen) {
            var arrayDeleteMultiProductos = [];
            var existeMultiProducto = false;
            for (var i = 0, leng = arrayVenta.length; i < leng; i++) {
                if (arrayVenta[i].statusMultiproduct && arrayVenta[i].statusMultiproduct == "finished") {
                    existeMultiProducto = true;
                    var objectMultiProd = arrayVenta[i];
                    var idProdArray = null;
                    for (var a = 0, leng = arrayVenta.length; a < leng; a++) {
                        if (objectMultiProd.valuesOld.id == arrayVenta[a].id) {
                            idProdArray = a;
                            break;
                        }
                    }
                    if (idProdArray != null) {
                        if (objectMultiProd.valuesOld)
                            var cantidadPaquete = objectMultiProd.valuesOld.cantidadPaquete;
                        if (objectMultiProd.selectUnidadPaquete != "" && origen === "selectorPaquete")
                            cantidadPaquete = objectMultiProd.selectUnidadPaquete.cantidad;

                        if (objectMultiProd.selectUnidadPaquete == "")
                            cantidadPaquete = 1;
                        //arrayVenta[idProdArray].numProdExistencia = arrayVenta[idProdArray].numProdExistencia + (objectMultiProd.numProdExistencia * cantidadPaquete);
                        //arrayDeleteMultiProductos.push(i)
                    } else {
                        /*objectMultiProd.id = objectMultiProd.valuesOld.id;
                        //objectMultiProd.nombre = objectMultiProd.valuesOld.nombre;
                        // objectMultiProd.descripcion = objectMultiProd.valuesOld.descripcion;
                        //objectMultiProd.precioVenta = objectMultiProd.valuesOld.precioVenta;
                        var cantidadPaquete = objectMultiProd.valuesOld.cantidadPaquete;
                        if(objectMultiProd.selectUnidadPaquete != "" && objectMultiProd.selectUnidadPaquete != null && origen === "selectorPaquete")
                            cantidadPaquete = objectMultiProd.selectUnidadPaquete.cantidad;
                        if(objectMultiProd.selectUnidadPaquete == null)
                        {
                            objectMultiProd.selectUnidadPaquete = "";
                        }
                        if(objectMultiProd.selectUnidadPaquete == "")
                        {
                            cantidadPaquete = 1;
                        }
                        //objectMultiProd.numProdExistencia = (objectMultiProd.numProdExistencia * cantidadPaquete);
                        objectMultiProd.id = objectMultiProd.valuesOld.id;
                        delete objectMultiProd.statusMultiproduct;
                        delete objectMultiProd.valuesOld;*/
                    }//fin else
                }//fin if paquete
                else if (arrayVenta[i].dataPaquete && arrayVenta[i].dataPaquete.length > 0 && origen == "selectorPaquete") {
                    var cantidadPaquete = 1;
                    if (typeof arrayVenta[i].selectUnidadPaquete == "undefined")
                        arrayVenta[i].selectUnidadPaquete = "";
                    if (arrayVenta[i].selectUnidadPaquete != "")
                        cantidadPaquete = arrayVenta[i].selectUnidadPaquete.cantidad;
                    arrayVenta[i].numProdExistencia = arrayVenta[i].numProdExistencia * cantidadPaquete;
                }

            }//fin primer for
            for (var i = arrayDeleteMultiProductos.length - 1; i >= 0; i--) {
                arrayVenta.splice(arrayDeleteMultiProductos[i], 1);
            }
            if (!existeMultiProducto && origen == "selectorPaquete") {
                var cantidadPaquete = 1;
                if (producto.selectUnidadPaquete != "")
                    cantidadPaquete = producto.selectUnidadPaquete.cantidad;
                producto.numProdExistencia = producto.numProdExistencia * cantidadPaquete;
            }
            //  for(var i = 0, leng = arrayDeleteMultiProductos.length; i < leng; i++) {
            // arrayVenta.splice(arrayDeleteMultiProductos[i], 1);
            // i--;leng--;
            //  }
            //console.log("==> El array queda: ",angular.copy(arrayVenta));
            if (producto != null) {
                //Se valida si el SKU pertenece a algun reto para añadir el indicador.
                if (!producto.retos) {
                    producto.retos = "0";
                    $rootScope.prodRetos.forEach(function (productoReto) {
                        if (productoReto.sku == producto.codigoBarras) {
                            producto.retos = "1";
                            producto.idReto = productoReto.idReto;
                        }
                    });
                }
                $scope.agregarProductoArrayVenta(producto, arrayVenta, numSale, sumar, origen);
            }
            else {

                // try{$scope.$apply();}catch(err){}
                if (!$scope.$$phase) $scope.$apply();
                if (flagOffer) {
                    $scope.searchOffer(arrayVenta, numSale);
                }
            }
        }

        //Junta los productos iguales
        $scope.juntarMismosProductos = function (arrayVenta) {
            for (var i = 0; i < arrayVenta.length; i++) {
                arrayVenta[i].cantidadProd = arrayVenta[i].numProdExistencia;
                $scope.actualizarProducto(arrayVenta[i], arrayVenta, i);
            }
        }

        $scope.actualizarProducto = function (producto, arrayVenta, index) {
            arrayVenta.splice(index, 1);
            var indexAux = arrayVenta.map(function (item) {
                return item.codigoBarras;
            }).indexOf(producto.codigoBarras);
            if (indexAux == -1) {
                if (producto.newSalePrice != undefined && producto.newSalePrice > 0) {
                    producto.precioVenta = producto.newSalePrice;
                }
                arrayVenta.splice(index, 0, producto);
            } else {
                var prodToadd = arrayVenta[indexAux];
                producto.precioVenta = prodToadd.newSalePrice;

                producto.numProdExistencia = producto.numProdExistencia + prodToadd.numProdExistencia;
                arrayVenta.splice(indexAux, 1);
                arrayVenta.splice(index, 0, producto);
            }
        }

        // Elimina producto de la venta activa
        $scope.eliminarProductoVenta = function (index) {
            //console.log('eliminarProductoVenta', index);

            if ($scope.venta == 1) {
                if ($scope.venta1[index].isAgranel) {
                    $scope.total1 -= $scope.venta1[index].precioVenta;
                } else {
                    $scope.total1 -= $scope.venta1[index].precioVenta * $scope.venta1[index].numProdExistencia;
                }

                for (var i = 0; i < $scope.copiaRecargas1.length; i++) {
                    if ($scope.venta1[index].id == $scope.copiaRecargas1[i].id) {
                        $scope.copiaRecargas1.splice(i, 1);
                        $log.debug($scope.copiaRecargas1);
                    }
                }

                $scope.venta1.splice(index, 1);
                $scope.removeMultiProductos(null, angular.copy($scope.venta1), 1, false, true);
            } else if ($scope.venta == 2) {
                if ($scope.venta2[index].isAgranel) {
                    $scope.total2 -= $scope.venta2[index].precioVenta;
                } else {
                    $scope.total2 -= $scope.venta2[index].precioVenta * $scope.venta2[index].numProdExistencia;
                }
                for (var i = 0; i < $scope.copiaRecargas2.length; i++) {
                    if ($scope.venta2[index].id == $scope.copiaRecargas2[i].id) {
                        $scope.copiaRecargas2.splice(i, 1);
                        $log.debug($scope.copiaRecargas2);
                    }
                }

                $scope.venta2.splice(index, 1);
                $scope.removeMultiProductos(null, angular.copy($scope.venta2), 2, false, true);
            } else {
                if ($scope.venta3[index].isAgranel)
                    $scope.total3 -= $scope.venta3[index].precioVenta;
                else
                    $scope.total3 -= $scope.venta3[index].precioVenta * $scope.venta3[index].numProdExistencia;
                for (var i = 0; i < $scope.copiaRecargas3.length; i++) {
                    if ($scope.venta3[index].id == $scope.copiaRecargas3[i].id) {
                        $scope.copiaRecargas3.splice(i, 1);
                        $log.debug($scope.copiaRecargas3);
                    }
                }
                $scope.venta3.splice(index, 1);
                $scope.removeMultiProductos(null, angular.copy($scope.venta3), 3, false, true);
            }

        }

        // Calcula el total de la venta activa
        $scope.totalSumar = function (venta) {


            if ($scope.venta == 1) {
                $scope.total1 += venta.precioVenta;
                console.log("total venta", $scope.total1);
                //validar picker de scanner
                //   if (!$rootScope.isTPV && !$rootScope.isiOS) {
                //       picker.updateTotalSale($scope.total1);
                //   }
            } else if ($scope.venta == 2) {
                $scope.total2 += venta.precioVenta;
                console.log("total venta", $scope.total2);
                //validar picker de scanner
                //   if (!$rootScope.isTPV && !$rootScope.isiOS) {
                //       picker.updateTotalSale($scope.total2);
                //   }
            } else {
                $scope.total3 += venta.precioVenta;
                console.log("total venta", $scope.total3);
                //validar picker de scanner
                //   if (!$rootScope.isTPV && !$rootScope.isiOS) {
                //       picker.updateTotalSale($scope.total3);
                //   }
            }
        }

        $scope.totalInput = function (venta) {
            if ($scope.venta == 1) {
                $scope.total1 = venta.numProdExistencia * venta.precioVenta;
            } else if ($scope.venta == 2) {
                $scope.total2 = venta.numProdExistencia * venta.precioVenta;
            } else {
                $scope.total3 = venta.numProdExistencia * venta.precioVenta;
            }
        }

        // Calcula el total de la venta activa
        $scope.totalSumaTodosLosProductos = function () {

            if ($scope.venta == 1) {
                $scope.total1 += venta.precioVenta;
            } else if ($scope.venta == 2) {
                $scope.total2 += venta.precioVenta;
            } else {
                $scope.total3 += venta.precioVenta;
            }
        }

        $scope.totalRestar = function (venta) {
            if ($scope.venta == 1) {
                $scope.total1 -= venta.precioVenta;
            } else if ($scope.venta == 2) {
                $scope.total2 -= venta.precioVenta;
            } else {
                $scope.total3 -= venta.precioVenta;
            }
        }

        $rootScope.buscar = function () {
            $rootScope.objSearchResult = [];
            $rootScope.textSearchProduct = "";
            $rootScope.msgRespSearchProd = "";
            $rootScope.respSearchProductShow = false;
            if (!$scope.$$phase) $scope.$apply(); // try{$scope.$apply();}catch(err){}
        }


        $scope.cancelTA = function () {
            $scope.modalTAClose();
            $scope.recargaTA.numPhone1 = "";
            $scope.recargaTA.numPhone2 = "";
            $(".modal-backdrop").remove();
            $scope.recargaTA.checkBolsaComisionTA = false;
            $scope.getRecargasSuccessBySale();
            $rootScope.blockBackkeyDown = false;
        };

        $scope.loadingTA = function () {
            $("#inactivar_modalTA").removeClass("hide");
            // $(".modal-backdrop").css("z-index",10001);
            // $("#modal-ta .btn_aceptarTA").css("z-index",10002);
            $(".btn_aceptarTA").addClass("hide");
            $(".btn_loadinTA").removeClass("hide");
            $("#phoneNumberOne").attr("readonly", "readonly");
            $("#phoneNumberTwo").attr("readonly", "readonly");
            $(".btn_cancelTA").attr("disabled", "disabled");
            if (!$scope.$$phase) $scope.$apply(); // try{$scope.$apply();}catch(err){}
        };
        $scope.finishedTA = function () {
            $("#inactivar_modalTA").addClass("hide");
            // $(".modal-backdrop").css("z-index",1040);
            // $("#modal-ta .btn_aceptarTA").css("z-index","");
            $(".btn_aceptarTA").removeClass("hide");
            $(".btn_loadinTA").addClass("hide");
            $("#phoneNumberOne").removeAttr("readonly");
            $("#phoneNumberTwo").removeAttr("readonly");
            $(".btn_cancelTA").removeAttr("disabled");
        };
        $scope.warningrecharge = function (index) {
            var saleArray = null;
            if ($scope.venta == 1) {
                saleArray = angular.copy($scope.venta1)
            } else if ($scope.venta == 2) {
                saleArray = angular.copy($scope.venta2)
            } else if ($scope.venta == 3) {
                saleArray = angular.copy($scope.venta3)
            }
            //console.log("Prod=>",saleArray[index]);
            cadena = "Se tiene " + saleArray[index].stockProcessing + " servicio(s) exitoso(s).\n";
            if (saleArray[index].stock > saleArray[index].stockProcessing) {
                cadena += "Para poder finalizar la venta, y no requiere de los " + saleArray[index].stock + " servicios, ajuste el numero del servicio y continue la venta.\n";
            }
            cadena += "Realice el cobro y finalice la venta.";
            alert(cadena);
        };

        // Mostrar modal de recarga al cobrar
        $scope.continuarTA = function () {
            document.activeElement.blur();
            $scope.loadingTA();
            //Valores default
            setTimeout(function () {
                if (($scope.recargaTA.numPhone1 != "" && $scope.recargaTA.numPhone2 != "") && $scope.recargaTA.numPhone1 == $scope.recargaTA.numPhone2 && $scope.recargaTA.numPhone1.length == 10) { //$scope.recargaTA.numPhone1.length == 10 &&
                    var failFunction = function (msg) {
                        if (msg)
                            $scope.errorShow(msg);
                        $scope.startSale = false;
                        $scope.finishedTA();
                    };
                    var functionParam = function (param) {
                        var bolsaTA = 0;
                        if ($scope.recargaTA.checkBolsaComisionTA) {
                            bolsaTA = 1;
                        }
                        var typePayment = "1";
                        switch (String($scope.infoSale.tipoPago)) {
                            case "2":
                                typePayment = "2";
                                break;
                        }
                        //console.log("EL TIPO DE PAGO ES: ",typePayment);

                        var cont = "";
                        if ($scope.titleModalTA == "Venta de Tiempo Aire") {
                            cont = {
                                "transaccion": {
                                    "infoTransaccion": {
                                        "type": $scope.ProductTA.type,
                                        "idTipoPago": typePayment,
                                        "idTransSwitch": generateIdTransaction(infoService.idUsuarioOrigen)
                                    },
                                    "aliasUsuarioOrigen": infoService.alias,
                                    "idUsuarioOrigen": infoService.idUsuarioOrigen,
                                    "carrier": $scope.ProductTA.carrier,
                                    "numeroTel": parseInt($scope.recargaTA.numPhone1),
                                    "subTotal": parseFloat($scope.ProductTA.precioVenta),
                                    "total": parseFloat($scope.ProductTA.precioVenta),
                                    "bolsaTA": bolsaTA,
                                    "ventaId": (($scope.idTicketBySale[$scope.venta]) ? $scope.idTicketBySale[$scope.venta] : date.getTime()),
                                    "comision": "0.00",
                                    "idCajero": 0,
                                    "idShopper": 0,
                                    "lealtadId": 0
                                }
                            }
                        } else {
                            cont = {
                                "transaccion": {
                                    "infoTransaccion": {
                                        "type": "PTE",
                                        "idTipoPago": typePayment,
                                        "idTransSwitch": generateIdTransaction(infoService.idUsuarioOrigen)
                                    },
                                    "aliasUsuarioOrigen": infoService.alias,
                                    "idUsuarioOrigen": infoService.idUsuarioOrigen,
                                    "numeroTel": parseInt($scope.recargaTA.numPhone1),
                                    "subTotal": parseFloat($scope.ProductTA.precioVenta),
                                    "total": parseFloat($scope.ProductTA.precioVenta),
                                    "bolsaTA": bolsaTA,
                                    "ventaId": (($scope.idTicketBySale[$scope.venta]) ? $scope.idTicketBySale[$scope.venta] : date.getTime()),
                                    "idServicio": $scope.ProductTA.codigoBarras,
                                    "carrier": "Telcel",
                                    "comision": "0.00",
                                    "idCajero": 0,
                                    "idShopper": 0,
                                    "lealtadId": 0
                                }
                            }
                        }
                        console.log("$scope.idTicketBySale continuarTA", $scope.idTicketBySale[$scope.venta]);

                        //console.log("cont",cont);
                        var infoObject = {};
                        infoObject.param = param;
                        infoObject.checksum = checksum;
                        infoObject.failFunction = failFunction;
                        infoObject.bolsaTA = bolsaTA;

                        var cantidadIntentos = 12;
                        var intento = 0;
                        var requestTA = null;

                        var fSuccess = function (contEncripter, info) {

                            if (requestTA == null) {
                                requestTA = {
                                    "request": {
                                        "param": info.param,
                                        "cont": contEncripter
                                    }
                                };
                            }

                            if (intento < cantidadIntentos) {
                                intento++;
                                var tiempoEspera = 10000;//10 Segundos
                                if (intento > 1) {
                                    tiempoEspera = 10000;//10 Segundos
                                    console.log("Espera para enviar reintento " + tiempoEspera + "milis");
                                } else {
                                    tiempoEspera = 0;
                                }

                                var successTransactionTA = function (respService) {
                                    //console.log("respService",respService);
                                    var x2js = new X2JS();
                                    var objService = respService;
                                    //console.log("objService",objService, infoService.key);
                                    if (objService.response.error && objService.response.error != "false") {
                                        if (objService.response.idError === "-3") {//Transaccion en proceso
                                            fSuccess(contEncripter, info);
                                        } else {
                                            alert("¡Error " + objService.response.idError + "! " + objService.response.msg);
                                            $scope.finishedTA();
                                            if (!$scope.$$phase) $scope.$apply();
                                        }
                                    } else {
                                        /* Desencriptar */
                                        var fSuccessD = function (respMsgDese, infoD) {
                                            var registroResp = JSON.parse(respMsgDese);
                                            if (registroResp.approved) {
                                                if ($rootScope.isTPV) {
                                                    $scope.fillTicketTiempoAire(registroResp);
                                                } else if (printer.available) {
                                                    $scope.ticketTiempoAireBluetooth(registroResp);
                                                } else if ($rootScope.isTPVSmartPOS) {
                                                    $scope.ticketTiempoAireSmartPOS(registroResp);
                                                }
                                                if ($scope.ProductTA.stockProcessing) {
                                                    $scope.ProductTA.stockProcessing++;
                                                } else {
                                                    $scope.ProductTA.stockProcessing = 1;
                                                }
                                                if ($scope.ProductTA.numProdExistencia == $scope.ProductTA.stockProcessing) {
                                                    $scope.ProductTA.statusCarrier = "finished";
                                                } else {
                                                    $scope.ProductTA.statusCarrier = "pending";
                                                }
                                                actualizarNombreProducto($scope.ProductTA.id, " " + $scope.recargaTA.numPhone1)

                                                infoService.saldoBE = parseFloat(registroResp.saldoBolsa);
                                                infoService.saldoCO = parseFloat(registroResp.saldoBolsaTA);
                                                $rootScope.saldoBE = infoService.saldoBE;
                                                $rootScope.saldoCO = infoService.saldoCO;

                                                var datasTest = {
                                                    "saldoBE": parseFloat(registroResp.saldoBolsa),
                                                    "saldoCO": parseFloat(registroResp.saldoBolsaTA)
                                                };
                                                dbSql.updateRows("tb_usuarioVM", datasTest, [], [], null);


                                                $scope.modalTAClose();
                                                $rootScope.blockBackkeyDown = false;

                                                //S E   C R E A   E V E N T O   F A C E B O O K   V E N T A T A
                                                if (configAnalytics.facebook) {
                                                    //Nombre del producto
                                                    let carrierFacebook = angular.copy($scope.ProductTA.carrier);
                                                    if ($scope.titleModalTA != "Venta de Tiempo Aire") {
                                                        carrierFacebook = "Telcel Paquetes";
                                                    }
                                                    $scope.responseTA = {
                                                        tienda: idTienda,
                                                        carrier: carrierFacebook,
                                                        numero: $scope.recargaTA.numPhone1,
                                                        folio: registroResp.folio,
                                                        total: registroResp.total,
                                                        hora: registroResp.hora,
                                                        codAut: registroResp.autCod,
                                                        carrierName: ($scope.isRecargaTA) ? $scope.dataRecargaTA.carrier : "Plan Telcel"
                                                    };

                                                }//***********************************************

                                                let fechaRecarga = registroResp.fecha.split("-");
                                                let horaRecarga = registroResp.hora.split(":");
                                                alert("Acción satisfactoria:\n  " + $scope.ProductTA.nombre + "\n " + $scope.recargaTA.numPhone1 + "\n" +
                                                    "Autorizacion:" + registroResp.autCod + "\n" +
                                                    "Folio: " + registroResp.folio + "\n" +
                                                    "Fecha: " + $recursosVM.formatDatetoString(new Date(fechaRecarga[2], fechaRecarga[1], fechaRecarga[0]), "dd-mm-yyyy") + "\n" +
                                                    "Hora: " + $recursosVM.formatDatetoString(new Date(fechaRecarga[2], fechaRecarga[1], fechaRecarga[0], horaRecarga[0], horaRecarga[1], horaRecarga[2]), "hh:mm:ss") + "\n" +
                                                    "Total: " + registroResp.total + "\n" +
                                                    "Saldo Bolsa: " + registroResp.saldoBolsa + "\n" +
                                                    "Saldo Bolsa T.A.: " + registroResp.saldoBolsaTA);

                                                $scope.recargaTA.checkBolsaComisionTA = false;
                                                $scope.finishedTA();
                                                $scope.ProcesoRecargaVenta();
                                                //console.log("respuesta TA",registroResp);
                                                TAImp = 1;
                                                TAObject = {
                                                    carrier: $scope.ProductTA.nombre,
                                                    numero: $scope.recargaTA.numPhone1,
                                                    folio: registroResp.folio,
                                                    total: registroResp.total,
                                                    hora: registroResp.hora,
                                                    codAut: registroResp.autCod
                                                };
                                                listTA.push(TAObject);
                                                TAObject = "";
                                                $scope.recargaTA.numPhone1 = "";
                                                $scope.recargaTA.numPhone2 = "";
                                            } else {
                                                $scope.finishedTA();
                                                $scope.modalTAClose();
                                                var respError = confirm("¡Error! No se pudo generar la acción del numero: " + $scope.recargaTA.numPhone1 + ". ¿Desea reintentar?");
                                                if (respError) {
                                                    $scope.ProductTA.statusCarrier = "pending";
                                                    $scope.recargaTA.numPhone1 = "";
                                                    $scope.recargaTA.numPhone2 = "";
                                                    $scope.recargaTA.checkBolsaComisionTA = false;
                                                    if (!$scope.$$phase) $scope.$apply(); // try{$scope.$apply();}catch(err){}
                                                    setTimeout(function () {
                                                        $scope.ProcesoRecargaVenta();
                                                    }, 500);
                                                } else {
                                                    $scope.getRecargasSuccessBySale();
                                                    $scope.recargaTA.numPhone1 = "";
                                                    $scope.recargaTA.numPhone2 = "";
                                                    $scope.recargaTA.checkBolsaComisionTA = false;
                                                    if (!$scope.$$phase) $scope.$apply(); // try{$scope.$apply();}catch(err){}
                                                    $scope.ProductTA.statusCarrier = "pending";
                                                }
                                            }
                                        }; //Fin fSuccessD
                                        var infoObjectD = {};
                                        infoObjectD.bolsaTA = info.bolsaTA;
                                        desencriptarThread(objService.response.msg, fSuccessD, info.failFunction, infoObjectD, objService.response.checksum, infoService.key);

                                    } //fin else error
                                };
                            } else {
                                $scope.messageShow('<strong>¡Error!</strong> Verifique su conexión a internet e intente nuevamente.');
                                $scope.finishedTA();
                            }
                            //Hace Pausa
                            setTimeout(function () {
                                servicioPOSTRecargaTA(JSON.stringify(requestTA), successTransactionTA, fSuccess, "Recarga TA", 150 * 1000);
                            }, tiempoEspera);
                            // }
                        } // fSuccess
                        encriptarThread(JSON.stringify(cont), fSuccess, failFunction, infoObject, checksum, infoService.key);
                    }; //FIn function param

                    var param = {
                        "idUsuario": parseInt(idTienda),
                        "idUsuarioOrigen": parseInt(infoService.idUsuarioOrigen),
                        "idDisp": String(infoService.macAddress),
                        "idTransaction": String(generateIdTransaction(infoService.idUsuarioOrigen)),
                        "cifrado": true,
                        "idApp": infoService.idAppMovil,
                        "appVersion": infoService.versionApp,
                        "versionBD": String(versionComisiones),
                        "macAddress": String(infoService.macAddress)
                    };
                    encriptarThread(JSON.stringify(param), functionParam, failFunction, null, null, passphrase);

                } else {
                    alert("Verifique el numero de teléfono introducido");
                    $scope.finishedTA();
                }
            }, 500);
        }

        function actualizarNombreProducto(id, nombre) {
            for (var i = 0; i < $scope.infoSale.preSalesArray.length; i++) {
                if ($scope.infoSale.preSalesArray[i].id == id) {
                    $scope.infoSale.preSalesArray[i].nombre += nombre;
                    return;
                }
            }
        }

        $scope.fillTicketTiempoAire = function (dataResponseTA) {
            $printService.imprimirTicketTPVTiempoAire(dataResponseTA, $scope.ProductTA, $scope.recargaTA.numPhone1, idTienda, $rootScope.nombreMacario).then(
                function (res) {
                    console.log("Ticket: " + res);
                }, function (err) {
                    console.error(err);
                }).catch(function (error) {
                    console.error("No fue posible conectar la impresora: " + error);
                });
        }

        $scope.ticketTiempoAireBluetooth = function (dataResponseTA) {
            $printService.imprimirTicketBluetoothTiempoAire(dataResponseTA, $scope.ProductTA, $scope.recargaTA.numPhone1, idTienda, $rootScope.nombreMacario).then(
                function (res) {
                    console.log("Ticket: " + res);
                }, function (err) {
                    console.error(err);
                }).catch(function (error) {
                    console.error("No fue posible conectar la impresora: " + error);
                });
        }

        $scope.ticketTiempoAireSmartPOS = function (dataResponseTA) {
            $rootScope.modal_printingTPV();
            $printService.imprimirTicketSmartPOSTiempoAire(dataResponseTA, $scope.ProductTA, $scope.recargaTA, idTienda, $rootScope.nombreMacario).then(
                function (res) {
                    console.log("Ticket: " + res);
                    $rootScope.closeModal_printingTPV();
                }, function (err) {
                    console.error(err);
                    $rootScope.closeModal_printingTPV(err);
                }).catch(function (error) {
                    $rootScope.closeModal_printingTPV(error);
                    console.error("No fue posible conectar la impresora: " + error);
                });
        }

        $scope.fillTicketPagoServicio = function (transactionData, serviceData) {
            if ($rootScope.isTPV) {
                $printService.imprimirTicketTPVPS(transactionData, serviceData, $scope.dataEnvio).then(
                    function (res) {
                        console.log("Ticket: " + res);
                    }, function (err) {
                        console.error(err);
                    }).catch(function (error) {
                        console.error("No fue posible conectar la impresora: " + error);
                    });
            } else if (printer.available) {
                $printService.imprimirTicketBluetoothPS(transactionData, serviceData, $scope.dataEnvio).then(
                    function (res) {
                        console.log("Ticket: " + res);
                    }, function (err) {
                        console.error(err);
                    }).catch(function (error) {
                        console.error("No fue posible conectar la impresora: " + error);
                    });
            } else if ($rootScope.isTPVSmartPOS) {
                $rootScope.modal_printingTPV();
                $printService.imprimirTicketSmartPOSPS(transactionData, serviceData, $scope.dataEnvio).then(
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

        $scope.fillTicketTarjetaElectronica = function (response, tarjeta) {
            $printService.imprimirTicketTPVTE(response, tarjeta, $scope.model_terjetaE).then(
                function (res) {
                    console.log("Ticket: " + res);
                }, function (err) {
                    console.error(err);
                }).catch(function (error) {
                    console.error("No fue posible conectar la impresora: " + error);
                });
        }

        $scope.fillTicketPagoTarjeta = function (response, img) {
            $printService.imprimitTicketTPVCobroTarjeta(response).then(
                function (res) {
                    console.log("Ticket: " + res);
                }, function (err) {
                    console.error(err);
                }).catch(function (error) {
                    console.error("No fue posible conectar la impresora: " + error);
                });
        }

        /*
         * TARJETAS ELECTRONICAS
         */
        //Consumir el servicio Tarjeta electronica  
        $scope.generatePaymentElectronicCards = function () {

            $("#tarjeta_elect").addClass("hide");
            $("#loadingTarjeta_elect").removeClass("hide");
            setTimeout(function () {
                if ($scope.validateTE()) {
                    var failFunction = function (msg) {
                        if (msg)
                            $scope.messageShow(msg);

                        $("#tarjeta_elect").removeClass("hide");
                        $("#loadingTarjeta_elect").addClass("hide");
                    };

                    var functionParam = function (param) {
                        var cont = {
                            "transaccion": {
                                "infoTransaccion": {
                                    "name": "",
                                    "type": $scope.typeTE,
                                    "idTipoPago": "1",
                                    "idTransSwitch": generateIdTransaction(infoService.idUsuarioOrigen)
                                },
                                "versionComisiones": versionComisiones,
                                "aliasUsuarioOrigen": infoService.alias,
                                "idUsuarioOrigen": parseInt(infoService.idUsuarioOrigen),
                                "sku": $scope.img_modal,
                                "celular": parseInt($scope.model_terjetaE.number),
                                "email": $scope.model_terjetaE.email,
                                "subTotal": parseFloat($scope.img_price),
                                "comision": parseFloat($scope.img_comision),
                                "total": parseFloat($scope.img_price),
                                "ventaId": (($scope.idTicketBySale[$scope.venta]) ? $scope.idTicketBySale[$scope.venta] : date.getTime()),
                                "idCajero": 0,
                                "idShopper": 0,
                                "lealtadId": 0,
                                "bolsaTA": ($scope.model_terjetaE.checkBolsaComisionTA) ? 1 : 0
                            }
                        };

                        let cantidadIntentos = 12;
                        let intento = 0;
                        let requestTE = null;

                        var fSuccess = function (ContEncripter) {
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

                                var successTransactionTE = function (objService) {
                                    //console.log("respService",objService);
                                    if (objService.response.error && objService.response.error != "false") {
                                        failFunction("¡Error " + objService.response.idError + "! " + objService.response.msg);
                                    } else {
                                        var fSuccessD = function (registroResp) {
                                            var objResp = JSON.parse(registroResp);

                                            if (objResp.approved == true) {

                                                if ($scope.ProductTE.stockProcessing) {
                                                    $scope.ProductTE.stockProcessing++;
                                                } else {
                                                    $scope.ProductTE.stockProcessing = 1;
                                                }
                                                if ($scope.ProductTE.stock == $scope.ProductTE.stockProcessing) {
                                                    $scope.ProductTE.statusCarrier = "finished";
                                                } else {
                                                    $scope.ProductTE.statusCarrier = "pending";
                                                }


                                                Plugin_Alert.showAlert(
                                                    "¡Transacción exitosa!",
                                                    "Información de la transacción: " +
                                                    "Total: $ " + objResp.subTotal + ". " +
                                                    "Código de autorización: " + objResp.authCode + ".");

                                                var objectTarjetas = $scope.ProductTE.electronicCards;
                                                objectTarjetas.fecha = objResp.fecha;
                                                objectTarjetas.subTotal = objResp.subTotal;

                                                //S E   C R E A   E V E N T O   F A C E B O O K   V E N T A T E
                                                if (configAnalytics.facebook) {

                                                    $scope.responseTE = {
                                                        carrier: objectTarjetas.carrier,
                                                        numero: objectTarjetas.celular,
                                                        folio: objResp.folio,
                                                        total: objResp.subTotal,
                                                        hora: objResp.hora,
                                                        descripcion: upc,
                                                        codAut: objResp.authCode
                                                    };

                                                }
                                                //************************************************

                                                objectTarjetas.celular = celularTE;
                                                objectTarjetas.te = $scope.img_modal;
                                                /*if(!$rootScope.isiOS){
                                                  PluginsVM.imprimirTE(function(data) {
                                                      console.log(data)
                                                  }, function(data) {
                                                      console.log(data)
                                                  }, [$rootScope.nombreMacario, objectTarjetas]);
                                                }*/
                                                $scope.fillTicketTarjetaElectronica(objResp, objectTarjetas);
                                                $scope.resetTE();

                                                infoService.saldoBE = parseFloat(objResp.saldoBolsa);
                                                infoService.saldoCO = parseFloat(objResp.saldoBolsaTA);
                                                $rootScope.saldoBE = infoService.saldoBE;
                                                $rootScope.saldoCO = infoService.saldoCO;
                                                $scope.saldoComisiones = infoService.saldoCO;
                                                $scope.saldoBolsaE = infoService.saldoBE;


                                                var datasTest = {
                                                    "saldoBE": parseFloat(objResp.saldoBolsa),
                                                    "saldoCO": parseFloat(objResp.saldoBolsaTA)
                                                };
                                                dbSql.updateRows("tb_usuarioVM", datasTest, [], [], null);
                                                $("#tarjeta_elect").removeClass("hide");
                                                $("#loadingTarjeta_elect").addClass("hide");
                                                var dataRetoVMPendiente = {
                                                    cant: 1,
                                                    fechaVenta: $recursosVM.formatDatetoString(new Date(), "yyyy-mm-dd hh:mm:ss.ii"),
                                                    idMovil: parseInt(infoService.idUsuarioOrigen),
                                                    idOferta: 0,
                                                    idProd: -3,
                                                    idTienda: parseInt(idTienda),
                                                    idVenta: $scope.idTicketBySale[$scope.venta],
                                                    tipoVenta: 4,
                                                    carrier: objectTarjetas.carrier,
                                                    monto: objResp.subTotal,
                                                    odrId: 0,
                                                    status: 1,
                                                };

                                                var newKeyTA = firebase.database().ref("retosVMPendientes").child('web1').push().key;
                                                firebase.database().ref("retosVMPendientes/web1/" + newKeyTA).set(dataRetoVMPendiente);

                                                $scope.ProcesoTarjetasEVenta();
                                            } else {
                                                if (objResp.versionComisiones) {
                                                    //console.log("value variable versionComisiones: ",versionComisiones);
                                                    versionComisiones = objResp.versionComisiones;
                                                    datasTest = {
                                                        versionComisiones: versionComisiones
                                                    };
                                                    var fchangeVersion = function () {
                                                        //console.log("SECCESS cambio de version");
                                                    }
                                                    dbSql.updateRows("VersionInformation", datasTest, [], [], fchangeVersion);
                                                    //console.log("change variable versionComisiones: ",versionComisiones);
                                                }
                                                $("#tarjeta_elect").removeClass("hide");
                                                $("#loadingTarjeta_elect").addClass("hide");
                                                $scope.resetTE();
                                                $scope.messageShow("No fue aprobado")
                                            }
                                        }

                                        desencriptarThread(objService.response.msg, fSuccessD, failFunction, null, null, infoService.key);

                                    } //fin de la function success de desencriptarThread
                                } //fin de la function sucesstransactionTE...

                                //Hace Pausa
                                setTimeout(function () {
                                    servicioPOSTVentaTE(JSON.stringify(requestTE), successTransactionTE, fSuccess, "Tarjetas electronicas");
                                }, tiempoEspera);
                            }
                        }
                        encriptarThread(JSON.stringify(cont), fSuccess, failFunction, null, "", infoService.key);
                    }

                    celularTE = $scope.model_terjetaE.number;
                    getNewParamServiceThreadLamda(failFunction, functionParam, passphrase);

                } else {
                    $("#tarjeta_elect").removeClass("hide");
                    $("#loadingTarjeta_elect").addClass("hide");
                    $scope.messageShow(" <strong>¡Ups!</strong> Verifique la información.");
                }
            }, 500);
        }

        //Function para validar los campos TE
        $scope.validateTE = function () {
            if (String($scope.model_terjetaE.number).length != 10) return false;
            if (!$scope.model_terjetaE.number || $scope.model_terjetaE.number == "") return false;
            if (!$scope.model_terjetaE.numberConfirm || $scope.model_terjetaE.numberConfirm == "") return false;
            if ($scope.model_terjetaE.number != $scope.model_terjetaE.numberConfirm) return false;
            //Valida Email
            if (!$scope.model_terjetaE.email || !$Validate.isMail($scope.model_terjetaE.email)) {
                return false;
            }
            if ($scope.model_terjetaE.email != $scope.model_terjetaE.emailConfirm) return false;
            return true;
        }

        /*
         * Traer saldos del servidor
         */
        $scope.getSaldos = function () {
            $scope.saldoBolsaE = infoService.saldoBE;
            if ($scope.saldoBolsaE < 10) {
                addTagUrbanAirShip("saldoBEInsuficiente");
            }
            if ($scope.saldoBolsaE < 1000) {
                eventUrbanAirShip("saldoBolsa", $scope.saldoBolsaE);
            } else if ($scope.saldoBolsaE < 3000) {
                eventUrbanAirShip("saldoBolsa", $scope.saldoBolsaE);
            } else if ($scope.saldoBolsaE > 3000) {
                eventUrbanAirShip("saldoBolsa", $scope.saldoBolsaE);
            }

            $scope.saldoComisiones = infoService.saldoCO;
            $(".saldoMacario").removeClass("hide");
            $(".loadSaldoMacario").addClass("hide");
            if (!$scope.$$phase) $scope.$apply(); // try{$scope.$apply();}catch(err){}
        }
        $scope.getSaldos();
        //Funcion para verificar las recargas Exitosas en cola
        $scope.getRecargasSuccessBySale = function () {
            var saleArray = null;
            if ($scope.venta == 1) {
                saleArray = angular.copy($scope.venta1)
            } else if ($scope.venta == 2) {
                saleArray = angular.copy($scope.venta2)
            } else if ($scope.venta == 3) {
                saleArray = angular.copy($scope.venta3)
            }

            var cadena = "";
            for (var i = saleArray.length - 1; i >= 0; i--) {
                if (saleArray[i].carrierSale && saleArray[i].stockProcessing > 0) {
                    cadena += "(" + saleArray[i].stockProcessing + ") " + saleArray[i].nombre + "\n";
                }
            }
            if (cadena != "")
                alert("¡No olvide cerrar la venta con las recargas exitosas!\n" + cadena);
        }

        $scope.updateClientPayment = function (updateClienteToPay) {
            if (dbSql != null) {
                var updateQuery = "UPDATE tb_clientes set total=" + updateClienteToPay.total + " WHERE idCliente='" + updateClienteToPay.idCliente + "'";

                var queryUpdatePaymentClientsSuccess = function () {
                    //console.log("sales_controller", "Se actualizo total del cliente");

                    var updateClienteFB = {
                        alias: updateClienteToPay.alias,
                        ap_materno: updateClienteToPay.apMaterno,
                        ap_paterno: updateClienteToPay.apPaterno,
                        credito: updateClienteToPay.credito,
                        email: updateClienteToPay.email,
                        id_shopper: updateClienteToPay.idShopper,
                        lealtad: updateClienteToPay.lealtad == 1 ? true : false,
                        nombre: updateClienteToPay.nombre,
                        telefonoUno: updateClienteToPay.telefonoUno,
                        ultimoPago: updateClienteToPay.ultimoPago,
                        sexo: updateClienteToPay.sexo,
                        estatus: updateClienteToPay.estatus,
                        fecha_alta_lealtad: updateClienteToPay.fechaAltaLealtad,
                        fecha_nacimiento: updateClienteToPay.fecha_nacimiento,
                        direccion: updateClienteToPay.direccion,
                        total: updateClienteToPay.total

                    };
                    console.log("aqui cambiar la cantidad ?= 0", updateClienteToPay.total);
                    $rootScope.subirDatos(updateClienteFB, "clientes", updateClienteToPay.idCliente, true);

                };

                dbSql.makeInDB(updateQuery, [], queryUpdatePaymentClientsSuccess, function (err) { console.log("error al actualizar monto cliente "); });

            } else {
                //console.log($scope.TAG_CLIENT_CONTROLLER, "updateClientPayment|dbsql null");
            }
        };

        $scope.successFechaPromesa = function (parPromesaObject) {
            dbSql.makeInDB("select * from tb_clientes where idCliente = '" + parPromesaObject.idCliente + "'", [], function (tx, rx) {
                $scope.clienteSeleccionado = rx.rows.item(0);
                var fechaPromesaFirebase = {
                    idpago: parPromesaObject.idpago,
                    idCliente: parPromesaObject.idCliente,
                    fechaCompra: parPromesaObject.fechaCompra,
                    fechaPromesa: parPromesaObject.fechaPromesa,
                    estatus: 0,
                    idVenta: parPromesaObject.idVenta,
                    monto: parPromesaObject.monto,
                    montoTemp: 0
                };

                $rootScope.subirDatos(fechaPromesaFirebase, "promesasPago", parPromesaObject.idpago);
                //console.log("sales_controller cliente seleccionado", $scope.clienteSeleccionado);
                //console.log("sales_controller cliente seleccionado", parPromesaObject);
                $scope.clienteSeleccionado.total = $scope.clienteSeleccionado.total + parPromesaObject.monto;
                if (!$scope.$$phase) $scope.$apply();

                var ventaFirebase = {
                    fecha: $scope.ventaImprimir.fecha,
                    tipoPago: parseInt($scope.ventaImprimir.tipoPago),
                    total: $scope.ventaImprimir.total,
                    idCliente: parPromesaObject.idCliente
                };

                var detallesVenta = [];
                //console.log("sales_controller", $scope.ventaParaImprimir);

                for (var i = 0; i < $scope.ventaParaImprimir.length; i++) {
                    var detalleVenta = {
                        cantidad: $scope.ventaParaImprimir[i].numProdExistencia,
                        monto: $scope.ventaParaImprimir[i].isAgranel ? $scope.ventaParaImprimir[i].precioVenta : $scope.ventaParaImprimir[i].precioVenta * $scope.ventaParaImprimir[i].numProdExistencia,
                        precio: $scope.ventaParaImprimir[i].isAgranel ? $scope.ventaParaImprimir[i].precioVentaUnidad : $scope.ventaParaImprimir[i].precioVenta,
                        producto: $scope.ventaParaImprimir[i].nombre
                    }
                    detallesVenta.push(detalleVenta);
                }

                ventaFirebase.detalle = detallesVenta;

                $rootScope.subirDatos(ventaFirebase, "ventas", $scope.ventaImprimir.id);
                //console.log("sales_controller cliente seleccionado", $scope.clienteSeleccionado);

                $scope.updateClientPayment($scope.clienteSeleccionado);
                //$scope.clienteSeleccionado= null;
            }, function (err) {
                console.log("error cliente ", err);
            });
        };

        $scope.segundoProcesoInternoVenta = function (tipoPago, cambio, pago, ganancia, bndContinuar, distinctItems, cost, objectsProducts, totalFullSale, nextTicket) {
            console.log('qpay segundo proceso objects products ', objectsProducts);
            if (dbSql != null && bndContinuar) {

                var date = new Date();
                var d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), date.getHours(), date.getMinutes(), date.getSeconds(), date.getMilliseconds()));
                // fechaUTC = d.getFullYear()+"-"+twoDigitNumber(d.getMonth()+1)+"-"+twoDigitNumber(d.getDate())+" "+twoDigitNumber(d.getHours())+":"+twoDigitNumber(d.getMinutes())+":"+twoDigitNumber(d.getSeconds())+"."+d.getMilliseconds()+"Z";
                fecha = date.getFullYear() + "-" + twoDigitNumber(date.getMonth() + 1) + "-" + twoDigitNumber(date.getDate()) + " " + twoDigitNumber(date.getHours()) + ":" + twoDigitNumber(date.getMinutes()) + ":" + twoDigitNumber(date.getSeconds()) + "." + (String(date.getMilliseconds())).substring(0, 2);
                var uuid = device.uuid;

                var typePayment = 1;
                var idTransaccionSale = 0;
                $scope.ticketVenta.tipoPago = "Efectivo";
                switch (String(tipoPago)) {
                    case "2":
                        {
                            typePayment = 2;
                            $scope.ticketVenta.tipoPago = "Tarjeta";
                            break;
                        }
                    case "Fiado":
                        {
                            typePayment = 5;
                            $scope.ticketVenta.tipoPago = "Fiado";
                            break;
                        }
                    case "cobroLectorExterno":
                        {
                            typePayment = 8;
                            $scope.ticketVenta.tipoPago = "Tarjeta externa";
                            idTransaccionSale = $scope.lectorExterno.auth;
                            break;
                        }
                }

                // Validación de Qpay
                if ($scope.pagoBillpocket || $scope.procesoQpay || (($rootScope.isTPV || $rootScope.isGhia) && typePayment == 2)) {
                    if ($scope.pagoBillpocket) {
                        var idVentaNueva = $scope.referenciaTransferenciaQpay;
                    } else if ($rootScope.isTPV || $rootScope.isGhia) {
                        if ($scope.tpvPagoQpay) {
                            var idVentaNueva = $scope.referenciaTransferenciaQpay;
                        } else {
                            var idVentaNueva = $scope.idVentaTDCTPV;
                        }
                    } else {
                        var idVentaNueva = $scope.referenciaTransferenciaQpay;
                    }
                    var comision = $scope.consultaComision(totalFullSale);

                    totalFullSale = totalFullSale + comision;

                } else {
                    // var idVentaNueva = String(parseInt($scope.idTicketBySale[$scope.venta]));
                    var idVentaNueva = $scope.idTicketBySale[$scope.venta];
                    if (isNaN(idVentaNueva) || idVentaNueva == null) {
                        idVentaNueva = date.getTime()
                    }

                    idVentaNueva = String(idVentaNueva);

                    var comision = 0;
                }

                let lectorExterno = angular.copy($scope.lectorExterno);

                var ventaNueva = {
                    "id": (idVentaNueva) ? idVentaNueva : date.getTime(),
                    //"idCajero": (infoService.usuarioCajero) ? infoService.usuarioCajero : -1,
                    "idCajero": -1,
                    "total": (totalFullSale) ? parseFloat(totalFullSale) : 0.00,
                    "tipoPago": (typePayment) ? typePayment + "" : "1",
                    "fecha": fecha,
                    "upload": false, //si se subio al servidor
                    "numIntentos": 0,
                    "cambio": (cambio) ? parseFloat(cambio) : 0.00,
                    "pago": (pago) ? parseFloat(pago) : 0.00,
                    "ganancia": (ganancia) ? parseFloat(ganancia) : 0.00,
                    "comision": (comision) ? comision : 0,
                    "tieneOfertas": false,
                    "idTransaccion": idTransaccionSale,
                    "idDevice": uuid,
                    "nombreDevice": infoService.alias,
                    "idShopper": 0,
                    "idMecanicaLealtad": 0,
                    "isVentaGanador": false,
                    "lectorId": (lectorExterno && lectorExterno.lector && lectorExterno.lector.id) ? lectorExterno.lector.id : 0
                };
                //limpiar idTicket
                $scope.idTicketBySale[$scope.venta] = null;
                $scope.lectorExterno = {};
                //console.log("ventaNueva: ",ventaNueva);

                $scope.ventaImprimir = ventaNueva;

                objectsProducts = $scope.comisionPorDetalleDePedido(objectsProducts, ventaNueva);

                $scope.descripcionProductosQpay = angular.copy(objectsProducts);
                $scope.fechaVenta = (new Date(fecha.replace(" ", "T"))).getTime();
                //if($scope.procesoQpay ||  ($rootScope.isTPV && typePayment==2)) {
                if ($scope.procesoQpay) {
                    $('#modalLoading').modal('show');
                    $(".download_text").html("Guardando Información");
                    $scope.objSaveVentaQPay = {
                        tipoPago: tipoPago,
                        cambio: cambio,
                        pago: pago,
                        ganancia: ganancia,
                        bndContinuar: bndContinuar,
                        distinctItems: distinctItems,
                        cost: cost,
                        objectsProducts: objectsProducts,
                        totalFullSale: totalFullSale,
                        nextTicket: nextTicket,
                        ventaNueva: ventaNueva,
                        typePayment: typePayment,
                        date: date
                    };
                    $scope.ticketInfo.objVenta = ventaNueva;
                    $scope.ticketInfo.nombreMacario = $rootScope.nombreMacario;
                    $scope.guardarTransaccionEnVm();
                } else if ($scope.pagoBillpocket) {
                    $scope.pagoBillpocket = false;
                    $scope.transaccionBillpocketEnProceso = false;
                    $('#modalLoading').modal('show');
                    $(".download_text").html("Guardando Información");

                    $scope.objSaveVentaBillpoket = {
                        tipoPago: tipoPago,
                        cambio: cambio,
                        pago: pago,
                        ganancia: ganancia,
                        bndContinuar: bndContinuar,
                        distinctItems: distinctItems,
                        cost: cost,
                        objectsProducts: objectsProducts,
                        totalFullSale: totalFullSale,
                        nextTicket: nextTicket,
                        ventaNueva: ventaNueva,
                        typePayment: typePayment,
                        date: date
                    };

                    let objetoBillpoket = {
                        identifier: ($scope.transaccionQpay.Identifier) ? $scope.transaccionQpay.Identifier : $scope.referenciaTransferenciaQpay,
                        amount: $scope.transaccionQpay.Amount,
                        transactionId: $scope.transaccionQpay.TransactionID,
                        authorization: $scope.transaccionQpay.Authorization,
                        cardNumber: $scope.transaccionQpay.CardNumber,
                        cardType: $scope.transaccionQpay.CardType,
                        url: ($scope.transaccionQpay.Url) ? $scope.transaccionQpay.Url : '',
                        issuingBank: $scope.transaccionQpay.IssuingBank,
                        accountType: $scope.transaccionQpay.AccountType,
                        maskedPan: ($scope.transaccionQpay.maskedPan) ? $scope.transaccionQpay.maskedPan : '', //ToDo
                        email: ($scope.transaccionQpay.Email) ? $scope.transaccionQpay.Email : '',
                        phone: ($scope.transaccionQpay.Phone) ? $scope.transaccionQpay.Phone : '',
                        appLabel: $scope.transaccionQpay.AppLabel,
                        dateTime: $scope.transaccionQpay.DateTime,
                        arqc: $scope.transaccionQpay.Arqc,
                        aid: $scope.transaccionQpay.Aid,
                        tipoOperacion: 1, //Venta 1 - Cancelación 2
                        subtotal: $scope.subtotalQpay,
                        comision: $scope.transaccionQpay.Amount - $scope.subtotalQpay,
                        ventaId: ventaNueva.id
                    };
                    // respaldo Billpocket
                    console.log(".: Object Billpoket", objetoBillpoket);
                    let tipo = "BillPocket";
                    $sync.insertObject(objetoBillpoket, tipo, objetoBillpoket.identifier).then(function (response) {
                        console.log("Respuesta insertObject Billpoket: " + response);
                        $sync.sendSync().then(function (response) {
                            console.log("Respuesta sendSync Billpoket: " + response);
                            $('#modalLoading').modal('hide');
                        }).catch(function (error) {
                            console.error("Ocurrió un error al hacer sendSync Billpoket" + error);
                            $('#modalLoading').modal('hide');
                        });
                    })
                        .catch(function (error) {
                            console.error("Ocurrió un error al insertar el objeto de Sync Billpoket");
                            $('#modalLoading').modal('hide');
                        });

                    $scope.guardadoVentas($scope.objSaveVentaBillpoket.tipoPago,
                        $scope.objSaveVentaBillpoket.cambio,
                        $scope.objSaveVentaBillpoket.pago,
                        $scope.objSaveVentaBillpoket.ganancia,
                        $scope.objSaveVentaBillpoket.bndContinuar,
                        $scope.objSaveVentaBillpoket.distinctItems,
                        $scope.objSaveVentaBillpoket.cost,
                        $scope.objSaveVentaBillpoket.objectsProducts,
                        $scope.objSaveVentaBillpoket.totalFullSale,
                        $scope.objSaveVentaBillpoket.nextTicket,
                        $scope.objSaveVentaBillpoket.ventaNueva,
                        $scope.objSaveVentaBillpoket.typePayment,
                        $scope.objSaveVentaBillpoket.date);
                } else {
                    $scope.guardadoVentas(tipoPago, cambio, pago, ganancia, bndContinuar, distinctItems, cost, objectsProducts, totalFullSale, nextTicket, ventaNueva, typePayment, date);
                }
            }
        }

        $scope.finalizaSaveGuardadoVentaQpay = function () {
            $scope.guardadoVentas($scope.objSaveVentaQPay.tipoPago,
                $scope.objSaveVentaQPay.cambio,
                $scope.objSaveVentaQPay.pago,
                $scope.objSaveVentaQPay.ganancia,
                $scope.objSaveVentaQPay.bndContinuar,
                $scope.objSaveVentaQPay.distinctItems,
                $scope.objSaveVentaQPay.cost,
                $scope.objSaveVentaQPay.objectsProducts,
                $scope.objSaveVentaQPay.totalFullSale,
                $scope.objSaveVentaQPay.nextTicket,
                $scope.objSaveVentaQPay.ventaNueva,
                $scope.objSaveVentaQPay.typePayment,
                $scope.objSaveVentaQPay.date);
            $('#modalLoadingInventario').modal('hide');
            $('#modalLoading').modal('hide');

            addTagUrbanAirShip("firstPagoTDC");
        }

        $scope.openModalTicketTPVqpay = function () {
            $('#modalEnvioVoucher').modal('hide');
            $('#modal-imprimirQpay').modal('show');
        };

        $scope.guardadoVentas = function (tipoPago, cambio, pago, ganancia, bndContinuar, distinctItems, cost, objectsProducts, totalFullSale, nextTicket, ventaNueva, typePayment, date) {
            if (($rootScope.isTPV || $rootScope.isGhia) && typePayment == 2 && !$scope.procesoQpay && $scope.bndTpvConfig.mostrarCompraQpay) {
                $("#modal-aviso-qpay").modal("show");
            }

            var d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), date.getHours(), date.getMinutes(), date.getSeconds(), date.getMilliseconds()));
            fecha = date.getFullYear() + "-" + twoDigitNumber(date.getMonth() + 1) + "-" + twoDigitNumber(date.getDate()) + "T" + twoDigitNumber(date.getHours()) + ":" + twoDigitNumber(date.getMinutes()) + ":" + twoDigitNumber(date.getSeconds()) + "." + date.getMilliseconds();
            /*Guardar en SQL*/
            var fSuccess = function (tx, rs) {
                var objectsProductsTwo = null;
                for (var key in objectsProducts) {
                    if (!objectsProducts.hasOwnProperty(key)) continue;
                    objectsProducts[key]["idVenta"] = String(parseInt(ventaNueva.id));
                }

                var funcSucc = function () {
                    //Crear la entrada de dinero
                    var entradaDinero = {
                        "id": d.getFullYear() + twoDigitNumber(d.getMonth() + 1) + twoDigitNumber(d.getDate()) + twoDigitNumber(d.getHours()) + twoDigitNumber(d.getMinutes()) + twoDigitNumber(d.getSeconds()),
                        "idCorte": "", // insertar el id de corte actual
                        "idVenta": ventaNueva.id,
                        "fecha": fecha,
                        "idCajero": 0, //insertar id de cajero que realizo la venta
                        "tipo": TIPO_VENTA,
                        "descripcion": "",
                        "cantidad": ventaNueva.total
                    };

                    //CLEAN
                    var costoCambio = 0;
                    var ventaAux = null;
                    var ofertasAux = null;
                    if ($scope.venta == 1) {
                        ventaAux = angular.copy($scope.venta1);
                        costoCambio = $scope.total1;
                        $scope.total1 = 0;
                        $scope.venta1 = [];
                        ofertasAux = angular.copy($scope.ofertas1);
                        $scope.ofertas1 = null;
                    } else if ($scope.venta == 2) {
                        ventaAux = angular.copy($scope.venta2);
                        costoCambio = $scope.total2;
                        $scope.total2 = 0;
                        $scope.venta2 = [];
                        ofertasAux = angular.copy($scope.ofertas2);
                        $scope.ofertas2 = null;
                    } else {
                        ventaAux = angular.copy($scope.venta3);
                        costoCambio = $scope.total3;
                        $scope.total3 = 0;
                        $scope.venta3 = [];
                        ofertasAux = angular.copy($scope.ofertas3);
                        $scope.ofertas3 = null;
                    }
                    //console.log("$scope.infoSale.showCambio", $scope.infoSale.showCambio)
                    if ($scope.infoSale.showCambio == false) {
                        var cambio = $scope.efectivoCantidad - costoCambio;
                        //$scope.exitoShow("Venta cerrada exitosamente!!\nSu cambio es de: $"+cambio);
                        if ($scope.viewContentEnvio) {
                            //$scope.exitoShow("En un momento enviaremos un comprobante de pago");
                            $scope.limpiarEnvioServicios();
                        }
                    } else {
                        //$scope.exitoShow("Venta cerrada exitosamente!!");
                        if ($scope.viewContentEnvio) {
                            //$scope.exitoShow("En un momento enviaremos un comprobante de pago");
                            $scope.limpiarEnvioServicios();
                        }
                    }

                    $scope.startSale = false;
                    $scope.efectivoCantidad = 0;

                    // if(moduloSoloParaDesarrollo)
                    $scope.sendTPVSale(ventaNueva, objectsProductsTwo, ventaAux, ofertasAux); //TODO ARC
                    //console.log("venta a subir a firebase", objectsProducts);
                    if ($rootScope.networkStatusConnection) {
                        $scope.validarOfertas();
                    }
                    $scope.AddSaleFirebase(infoService, ventaNueva, typePayment, objectsProductsTwo, descuento_ofert);
                    console.log("firebase");

                    // ejecAlertModal("Ok", "Venta cerrada exitosamente");
                    $scope.modalEfectivoClose();
                    if (!$scope.$$phase) $scope.$apply(); // try{$scope.$apply();}catch(err){}
                    $scope.showInLed();
                    $scope.ventaParaImprimir = angular.copy(ventaAux);
                    if (typePayment == 1) {
                        $scope.ticketVenta.efectivo = parseFloat(pago);
                    } else {
                        $scope.ticketVenta.efectivo = 0;
                    }
                    //proceso de venta fiada
                    if (ventaNueva.tipoPago == "5") {
                        //inserta fecha promesa
                        var dateFechaPromesa = new Date();
                        var idPagoV = "" + dateFechaPromesa.getTime();
                        var idClienteV = $scope.clienteSeleccionado.idCliente;
                        var fechaCompraV = $scope.formatDate(dateFechaPromesa, "yyyy-mm-dd hh:mm:ss");
                        var fechaProm = $scope.fechaPromesaSeleccionada.split('/');
                        var fechaPromesaV = $scope.formatDate(new Date(fechaProm[1] + '/' + fechaProm[0] + '/' + fechaProm[2]), "yyyy-mm-dd hh:mm:ss");
                        var montoV = ventaNueva.total;
                        var idVentaV = ventaNueva.id;
                        var estatusV = 0;

                        $scope.fechaPromesaObject = {
                            idpago: idPagoV,
                            idCliente: idClienteV,
                            fechaCompra: fechaCompraV,
                            fechaPromesa: fechaPromesaV,
                            monto: montoV,
                            idVenta: idVentaV,
                            estatus: estatusV,
                            montoTemp: 0
                        };

                        var querySuccess = function (tx, rs) {
                            console.log("clientes Se inserto nuevo registro", rs);
                        };
                        //console.log("FECHA PRIMESA",  $scope.fechaPromesaObject );
                        dbSql.insertRow("tb_promesa_pago", $scope.fechaPromesaObject, querySuccess);
                        $scope.successFechaPromesa($scope.fechaPromesaObject);
                    }//fin proceso de venta fiada

                    $scope.ticketVenta.efectivo = $scope.ticketVenta.efectivo.toFixed(2);
                    var cambioTiket = parseFloat(pago) - costoCambio;
                    $scope.ticketVenta.cambio = cambioTiket.toFixed(2);
                    $scope.ticketVenta.subtotal = costoCambio.toFixed(2);
                    $scope.ticketVenta.total = costoCambio.toFixed(2);
                    if ($rootScope.isTPV) {
                        //PluginPuertosTPV.abrirCajon();

                        if ($scope.modalQpay) {
                            $scope.modalQpay = false;
                            $rootScope.blockBackkeyDown = true;
                            $rootScope.blockBackkeyDownAccion = 0;
                            $scope.imprimirVoucherQpay(true);
                            if (!$('#modalEnvioVoucher').hasClass("in")) {
                                $('#modalEnvioVoucher').modal({
                                    backdrop: 'static',
                                    keyboard: false
                                }).on('hidden.bs.modal', function () {
                                    $rootScope.blockBackkeyDown = false;
                                });
                            }
                        } else {
                            $('#modal-imprimir').modal('show');
                        }
                    } else if (printer.available) {//HABILITA LA MODAL DE IMPRESION PARA IMPRESORA BLUETOOTH
                        if ($scope.modalQpay) {
                            $scope.modalQpay = false;
                            $rootScope.blockBackkeyDown = true;
                            $rootScope.blockBackkeyDownAccion = 0;
                            $scope.imprimirVoucherQpayBluetooth(true);
                            if (!$('#modalEnvioVoucher').hasClass("in")) {
                                $('#modalEnvioVoucher').modal({
                                    backdrop: 'static',
                                    keyboard: false
                                }).on('hidden.bs.modal', function () {
                                    $rootScope.blockBackkeyDown = false;
                                });
                            }
                        } else {
                            $('#modal-imprimir').modal('show');
                        }
                    }
                    else if ($rootScope.isTPVSmartPOS) {//HABILITA LA MODAL DE IMPRESION PARA IMPRESORA BLUETOOTH
                        if ($scope.modalQpay) {
                            $scope.modalQpay = false;
                            $rootScope.blockBackkeyDown = true;
                            $rootScope.blockBackkeyDownAccion = 0;
                            $scope.imprimirVoucherQpaySmartPOS(true);
                            if (!$('#modalEnvioVoucher').hasClass("in")) {
                                $('#modalEnvioVoucher').modal({
                                    backdrop: 'static',
                                    keyboard: false
                                }).on('hidden.bs.modal', function () {
                                    $rootScope.blockBackkeyDown = false;
                                });
                            }
                        } else {
                            $('#modal-imprimir').modal('show');
                        }
                    }

                    if (ventaNueva.tipoPago != "2" || (ventaNueva.tipoPago == "2" && ($rootScope.isTPV || $rootScope.isGhia))) {
                        $scope.generaComprobanteCompra();
                    }

                    if ($rootScope.networkStatusConnection && ventaNueva.tipoPago != "2") {
                        if (localStorage.getItem('envioTicket') == "false") {
                            $scope.modalExito2();
                            setTimeout($scope.modalExitoClose2, 3000);
                        } else {
                            $scope.generaComprobanteCompra();
                            $('#modal-comprobante').modal('show');
                        }
                    } else if (ventaNueva.tipoPago != "2") {
                        if (localStorage.getItem('envioTicket') == "false") {
                            $scope.modalExito2();
                            setTimeout($scope.modalExitoClose2, 3000);
                        } else {
                            $scope.modalExito2();
                            setTimeout($scope.modalExitoClose2, 3000);
                        }
                    } else if (!$rootScope.networkStatusConnection) {
                        $scope.modalExito2();
                        setTimeout($scope.modalExitoClose2, 3000);
                    }

                    var dateVenta = new Date(ventaNueva.fecha);
                    $scope.reenvioComprobante(ventaNueva.id + "-" + dateVenta.getTime());
                    //console.log("objeto venta",ventaNueva);
                    //console.log("objeto venta aux",ventaAux);

                    console.timeEnd(".:tiempo de ejecucion:. venta cobroRapido");
                }//******* T E R M I N A   funcSucc

                //console.log("producto proceso 1", objectsProducts);
                objectsProductsTwo = angular.copy(objectsProducts);
                for (var key in objectsProducts) {
                    if (!objectsProducts.hasOwnProperty(key)) continue;
                    //console.log("Antes del Delete: ", objectsProducts);
                    objectsProducts[key].cantidad = objectsProducts[key].piezas;
                    delete objectsProducts[key].codigoBarras;
                    // delete objectsProducts[key].nombre;
                    delete objectsProducts[key].piezas;
                    delete objectsProducts[key].descripcion;
                    delete objectsProducts[key].numProdExistencia;
                    delete objectsProducts[key].isFavorito;
                    delete objectsProducts[key].nombreFabricante;
                    delete objectsProducts[key].nombreSubcategoria;
                    delete objectsProducts[key].typeTransaccion;
                    delete objectsProducts[key].isAgranel;
                    delete objectsProducts[key].descriptionGranel;
                    delete objectsProducts[key].compradoGranel;
                    delete objectsProducts[key].ventaCero;
                    //console.log("Despues del Delete: ", objectsProducts);
                    if (isNaN(objectsProducts[key].PrecioCompra)) {
                        objectsProducts[key].PrecioCompra = 0;
                    }
                }
                //console.log("tb_salidas_detalle_ventas_vm", objectsProducts);

                dbSql.insertArrayRows("tb_salidas_detalle_ventas_vm", objectsProducts, funcSucc);
            };
            dbSql.insertRow("tb_salidas_ventas_vm", ventaNueva, fSuccess);

            if ($rootScope.isTPV && !$scope.modalQpay) {
                $('#modal-imprimir').modal('show');
            }

            //Verifica si se encuentra impresora
            if (!$rootScope.isTPV) {
                $rootScope.permisosBluetooth($rootScope.getBluetoothDeviceList);
            }
        }

        //Subir venta a firebase

        $scope.AddSaleFirebase = function (infoService, ventaNueva, typePayment, objectsProducts, descuento_ofert) {

            var date = new Date();
            var fecha = date.getFullYear() + "-" + twoDigitNumber(date.getMonth() + 1) + "-" + twoDigitNumber(date.getDate()) + " " + twoDigitNumber(date.getHours()) + ":" + twoDigitNumber(date.getMinutes()) + ":" + twoDigitNumber(date.getSeconds()) + "." + date.getMilliseconds();
            //console.log("objProduct", objectsProducts);
            for (var i = 0; i < objectsProducts.length; i++) {
                if (objectsProducts[i].idOdp != 0) {
                    var arrayofertas_desc = descuento_ofert.productoVentasList;
                    for (var j = 0; j < arrayofertas_desc.length; j++) {
                        if (objectsProducts[i].idProd == descuento_ofert.productoVentasList[j].producto.id && typeof descuento_ofert.productoVentasList[j].oferta != "undefined" && objectsProducts[i].idOferta == descuento_ofert.productoVentasList[j].producto.productoAsociado.idOferta && objectsProducts[i].idOdp == descuento_ofert.productoVentasList[j].producto.productoAsociado.odp) {
                            var monto_tran = "";
                            if (descuento_ofert) {
                                //console.log("descuento_ofert", descuento_ofert);
                                if (arrayofertas_desc) {
                                    var monto_descuentos = arrayofertas_desc[j].producto.descuento;
                                    if (descuento_ofert.productoVentasList[j].producto.precioOferta != 0 || descuento_ofert.productoVentasList[j].producto.precioOferta == 0) {
                                        monto_tran = ((arrayofertas_desc[j].producto.numProdExistencia * arrayofertas_desc[j].producto.precioOferta) - monto_descuentos);
                                        //console.log("monto_tran", monto_tran);

                                    }
                                    var type_transaccion = 1;

                                    if (objectsProducts[i].typeTransaccion && objectsProducts[i].typeTransaccion == "-2") {
                                        type_transaccion = 4;
                                    } else if (objectsProducts[i].typeTransaccion && objectsProducts[i].typeTransaccion == "-1") {
                                        type_transaccion = 5;
                                    } else if (objectsProducts[i].typeTransaccion && objectsProducts[i].typeTransaccion == "-3") {
                                        type_transaccion = 8;
                                    }

                                    var nombre = descuento_ofert.productoVentasList[j].producto.nombre;
                                    var venta_id = objectsProducts[i].idVenta;
                                    var Prod_id = descuento_ofert.productoVentasList[j].producto.id;
                                    var nombreFabricante = objectsProducts[i].nombreFabricante;
                                    var nombreSubcategoria = objectsProducts[i].nombreSubcategoria;
                                    // if(descuento_ofert.productoVentasList[j].oferta.tipoId == 5 || descuento_ofert.productoVentasList[j].oferta.tipoId == 6){
                                    // var ganancia = objectsProducts[i].gananciaNeta/objectsProducts[i].piezas;
                                    // }else{
                                    if (descuento_ofert.productoVentasList[j].oferta.tipoId == 5 || descuento_ofert.productoVentasList[j].oferta.tipoId == 6) {
                                        var ganancia = objectsProducts[i].gananciaNeta / objectsProducts[i].piezas;
                                    } else {
                                        var ganancia = objectsProducts[i].gananciaNeta;
                                    }
                                    // }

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
                                    transaccion.idProd = Prod_id;
                                    transaccion.descripcion = nombre;
                                    transaccion.subCat = nombreSubcategoria;
                                    transaccion.fab = nombreFabricante;
                                    transaccion.monto = monto_tran;
                                    transaccion.ganancia = parseFloat(ganancia);
                                    transaccion.estado = 0;
                                    transaccion.isOffer = true;
                                    if (ventaNueva.lectorId != 0) {
                                        transaccion.lectorId = ventaNueva.lectorId;
                                        // transaccion.lector = ($scope.arrayLectores && $scope.arrayLectorByID(ventaNueva.lectorId) && $scope.arrayLectorByID(ventaNueva.lectorId).nombre) ? $scope.arrayLectorByID(ventaNueva.lectorId).nombre : "";
                                    }


                                    $scope.saveTransaccion(angular.copy(transaccion));

                                }
                            }
                        }
                    };

                } else {
                    var type_transaccion = 1;
                    if (objectsProducts[i].typeTransaccion && objectsProducts[i].typeTransaccion == "-2") {
                        type_transaccion = 4;
                    } else if (objectsProducts[i].typeTransaccion && objectsProducts[i].typeTransaccion == "-1") {
                        type_transaccion = 5;
                    } else if (objectsProducts[i].typeTransaccion && objectsProducts[i].typeTransaccion == "-3") {
                        type_transaccion = 8;
                    }

                    var nombre = objectsProducts[i].nombre;
                    var venta_id = objectsProducts[i].idVenta;
                    var Prod_id = objectsProducts[i].idProd;
                    var ganancia = objectsProducts[i].gananciaNeta;


                    var nombreFabricante = objectsProducts[i].nombreFabricante;
                    var nombreSubcategoria = objectsProducts[i].nombreSubcategoria;
                    var monto_tran2 = objectsProducts[i].total;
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
                    transaccion.idProd = Prod_id;
                    transaccion.descripcion = nombre;
                    transaccion.subCat = nombreSubcategoria;
                    transaccion.fab = nombreFabricante;
                    transaccion.monto = monto_tran2;
                    transaccion.ganancia = parseFloat(ganancia);
                    transaccion.estado = 0;
                    if (ventaNueva.lectorId != 0) {
                        transaccion.lectorId = ventaNueva.lectorId;
                        // transaccion.lector = ($scope.arrayLectores && $scope.arrayLectorByID(ventaNueva.lectorId) && $scope.arrayLectorByID(ventaNueva.lectorId).nombre) ? $scope.arrayLectorByID(ventaNueva.lectorId).nombre : "";
                    }

                    $scope.saveTransaccion(angular.copy(transaccion));
                    monto_tran = "";

                }

            }
        };

        /**
          * Función para subir transaccion a Firebase, si no es posible, se guardará en BDs
          * @param {object} transaccion 
          */
        $scope.saveTransaccion = function (transaccion) {

            var file = transaccion;
            var tranSync = {
                type: "transaccion",
                timestamp: transaccion.fecha,
                object: JSON.stringify(transaccion)
            };

            var functionSuccess = function () {
                if ($rootScope.networkStatusConnection) {
                    var ref = firebase.database().ref();
                    var uploadTask = ref.child("Tiendas/" + idTienda + '/transaccion/').push(file, function (err) {
                        if (!err) {
                            var condition = "object = ? and type = ?";
                            var arraydataCond = [tranSync.object, tranSync.type];
                            dbSql.deleteRow("SyncEntryMoney", condition, arraydataCond, function () {
                                console.log("Sync y Delete transacción in DB");
                            }, function () {
                                $scope.messageShow("<strong>Error en el reporte de la transacción, es necesario que se ponga en contacto con soporte para no tener problemas en su corte de caja.", 6500);
                            });
                        }
                    });
                }
            }
            dbSql.insertRow("SyncEntryMoney", tranSync, functionSuccess);
        }

        var products = [];
        var objVenta = {};

        $scope.sendTPVSale = function (ventaNueva, objProduct, ventaAux, ofertasAux) {
            //	var products = [];
            var descountTATotal = 0;
            //console.log("objProduct agus productos",objProduct);
            //console.log("objProduct agus",objProduct.length);
            //console.log("ventaAux",ventaAux);
            for (var index = 0; index < objProduct.length; index++) {

                if (objProduct[index].codigoBarras.substring(3, 0) == "999" || objProduct[index].codigoBarras.substring(3, 0) == "989") {
                    descountTATotal = descountTATotal + parseFloat(objProduct[index].total);
                } else {
                    var salidaG = 0;
                    if (objProduct[index].bulk == true || objProduct[index].bulk == "true") {
                        salidaG = 1;
                    }
                    var objProd = {}
                    objProd.upc = objProduct[index].codigoBarras;
                    objProd.piezas = parseFloat(objProduct[index].piezas);
                    objProd.nombre = objProduct[index].nombre;
                    objProd.descripcion = objProduct[index].descripcion;
                    objProd.precio = parseFloat(objProduct[index].PrecioVenta);
                    objProd.total = parseFloat(objProduct[index].total);
                    objProd.subtotal = parseFloat(objProduct[index].subtotal);
                    objProd.descuento = objProduct[index].descuento;
                    objProd.idOferta = objProduct[index].idOferta;
                    objProd.isFavorito = (String(objProduct[index].isFavorito) == "true") ? 1 : 0;
                    objProd.pagoTarjeta = 0;
                    objProd.costo = parseFloat(objProduct[index].PrecioCompra);
                    objProd.salidaG = salidaG;
                    objProd.numOfertas = objProduct[index].numOfertas;
                    objProd.odpId = objProduct[index].idOdp;
                    objProd.prodId = objProduct[index].idProd + ""; //parseInt(objProduct[index].idProd,10);
                    objProd.existencia = parseFloat(objProduct[index].productoExistencia);
                    objProd.rotacion = 0;
                    objProd.idPaquete = objProduct[index].idPaquete;
                    objProd.ventaCero = objProduct[index].ventaCero;
                    //objProd.retos = objProduct[index].retos;
                    objProd.retos = "0";
                    $rootScope.prodRetos.forEach(function (productoReto) {
                        if (productoReto.sku == objProd.upc)
                            objProd.retos = "1";
                    });

                    products.push(objProd);

                    var objectFabric = {};
                    //objectFabric.id = objProd.prodId;
                    objectFabric.sku = objProd.upc;
                    objectFabric.nombre = objProd.nombre;
                    objectFabric.precio = objProd.precio;
                    objectFabric.subCategoria = objProduct[index].nombreSubcategoria;
                    objectFabric.idTienda = idTienda;
                }
            }

            objVenta.id = ventaNueva.id;
            objVenta.fecha_hora = ventaNueva.fecha;
            objVenta.cajero = ventaNueva.idCajero;
            objVenta.total = (ventaNueva.total) - descountTATotal;
            objVenta.intento = 0;
            objVenta.tipoPago = ventaNueva.tipoPago;
            objVenta.comision = ventaNueva.comision;
            objVenta.generoEdad_id = 0;
            objVenta.idTransaccion = ventaNueva.idTransaccion;
            objVenta.producto = products;
            objVenta.lectorId = ventaNueva.lectorId;

            if (ofertasAux && ofertasAux.oferta !== null && ofertasAux.oferta !== undefined && ofertasAux.oferta.length > 0) {
                objVenta.oferta = ofertasAux.oferta;
            }
            // objVenta.ganancia=ventaNueva.profit;

            console.log("Venta Sync " + JSON.stringify(objVenta));
            //Guardar Venta para sincronizar
            var objSinc = {
                type: "venta",
                timestamp: objVenta.fecha_hora,
                object: JSON.stringify(objVenta)
            };
            //console.log("ObjectSincronice",JSON.stringify(objSinc),objSinc);

            var functionSuccess = function () {
                //console.log("objeto agus venta", objVenta);
                //console.log("is tdc", isTDC);
                objVenta.subtotal = ventaNueva.total - descountTATotal;
                objVenta.descuentoTotal = descountTATotal
                for (var i = 0; i < ventaAux.length; i++) {
                    if (typeof ventaAux[i].paymentServiceSale != "undefined" && ventaAux[i].paymentServiceSale) {
                        var objProd = {
                            piezas: 1,
                            nombre: ventaAux[i].nombre,
                            precio: parseFloat(ventaAux[i].precioVenta),
                            total: parseFloat(ventaAux[i].precioVenta),
                            paymentService: ventaAux[i].paymentService
                        };
                        objVenta.producto.push(objProd);
                    }
                }

                if (TAImp == 1 && ((infoService.alias.indexOf('WPOS-3') !== -1) || (infoService.alias.indexOf('msm8916_32') !== -1))) {
                    $('#modalImpSale').modal('show');
                } else {
                    if (isTDC == true) {
                        PluginsVM.imprimirTDCEstablecimiento(function (data) {
                            console.log(data)
                        }, function (data) {
                            console.log(data)
                        }, [$rootScope.nombreMacario, objVenta, objTDC]);
                        var modalTDC = document.getElementById('mensajesPagoTDC');
                        var printMoreButton = document.createElement("button");
                        printMoreButton.setAttribute('id', 'btn-ticket');
                        printMoreButton.innerHTML = 'Imprimir Copia Cliente';

                        modalTDC.appendChild(printMoreButton);
                        $("#btn-ticket").click(function () {
                            PluginsVM.imprimirTDC(function (data) {
                                console.log(data)
                            }, function (data) {
                                console.log(data)
                            }, [$rootScope.nombreMacario, objVenta, objTDC]);
                            objVenta = {};
                            listTA = [];
                            TAImp = 0;
                            products = [];
                            //console.log("venta ", $scope.venta);
                            cleanSale($scope.venta);
                            isTDC = false;
                            $('#modalPagoTDC').modal('hide');
                            modalTDC.removeChild(printMoreButton);
                        });
                        isTDC = false;
                        //PluginsVM.imprimir(function(data){console.log(data)},function(data){console.log(data)},[$rootScope.nombreMacario,objVenta]);
                        //$('#modalPagoTDC').modal('hide');
                    } else if ($scope.isQpay) {
                        // $scope.ticketInfo.objVenta = objVenta;
                        $scope.ticketInfo.objTDC = objTDC;
                        // $scope.ticketInfo.nombreMacario = $rootScope.nombreMacario;
                        $scope.creaTicketQpay();
                        $scope.isQpay = false;
                        $scope.desconectarQpay();
                    } else {
                        if ((infoService.alias.indexOf('WPOS-3') !== -1) || (infoService.alias.indexOf('msm8916_32') !== -1)) {
                            $('#modalImpSale').modal('show');
                        }
                    }
                }
                $scope.sendSaleProcess(); //Enviar la sincro
            }
            dbSql.insertRow("Synchronization", objSinc, functionSuccess);

            $scope.changeActiveSection("fav");
        };

        $scope.printSale = function () {
            $('#modalImpSale').modal('hide');
            if (TAImp == 1) {
                doTaProduct(listTA);
                PluginsVM.imprimir(function (data) {
                    console.log(data)
                }, function (data) {
                    console.log(data)
                }, [$rootScope.nombreMacario, objVenta]);
                objVenta = {};
                listTA = [];
                TAImp = 0;
                products = [];
                //console.log("venta ", $scope.venta);
                cleanSale($scope.venta);
            } else {
                PluginsVM.imprimir(function (data) {
                    console.log(data)
                }, function (data) {
                    console.log(data)
                }, [$rootScope.nombreMacario, objVenta]);
                objVenta = {};
                listTA = [];
                TAImp = 0;
                products = [];
                //console.log("venta ", $scope.venta);
                cleanSale($scope.venta);
            }
        }

        function cleanSale(venta) {
            switch (venta) {
                case 1:
                    $scope.venta1 = [];
                    $scope.total1 = 0;
                    $scope.ofertas1 = null;
                    break;
                case 2:
                    $scope.venta2 = [];
                    $scope.total2 = 0;
                    $scope.ofertas2 = null;
                    break;
                case 3:
                    $scope.venta3 = [];
                    $scope.total3 = 0;
                    $scope.ofertas3 = null;
                    break;
                default:
                    console.log("");
            }


        }

        function doTaProduct(listTA) {
            var iterator = listTA.length;
            //console.log("listaaa ", iterator);
            for (var i = 0; i < iterator; i++) {
                var objProdTA = {};
                objProdTA.upc = "";
                objProdTA.piezas = 1;
                objProdTA.nombre = "Número: " + listTA[i].numero + "\nCompañia: " + listTA[i].carrier.split(" ")[0] + "\nMonto: " + listTA[i].carrier.split(" ")[1] + "\nCodAut: " + listTA[i].codAut;
                objProdTA.descripcion = listTA[i].numero;
                objProdTA.precio = listTA[i].total;
                objProdTA.total = listTA[i].total;
                objProdTA.subtotal = listTA[i].total;
                objProdTA.descuento = listTA[i].descuento;
                objProdTA.idOferta = (listTA[i].productoAsociado == null) ? 0 : listTA[i].productoAsociado.idOferta;
                objProdTA.pagoTarjeta = 0;
                objProdTA.costo = listTA[i].total;
                objProdTA.salidaG = 0;
                objProdTA.numOfertas = listTA[i].numOffer;
                objProdTA.odpId = (listTA[i].productoAsociado == null) ? 0 : listTA[i].productoAsociado.odp;
                objProdTA.prodId = listTA[i].folio;
                objProdTA.existencia = 1;
                objProdTA.rotacion = 0;
                products.push(objProdTA);
                var total = parseFloat(objVenta.total) + parseFloat(listTA[i].total);
                objVenta.total = parseFloat(total).toFixed(2);
                objVenta.producto = products;
            }

        }

        /*Sincronizar inventario*/

        $scope.sendTPVInventory = function (objProduct, isSendSyncServer = false, diffInventario = 0) {
            var objProd = {};
            /**/
            objProd.Id = objProduct.id+""; //": "0006698491924",
            objProd.Nombre = objProduct.nombre; //": "JHFJHJGF",
            objProd.Descripcion = objProduct.descripcion; //": "MNBKHVKH",
            objProd.IdUnidadDeMedida = objProduct.idUnidadDeMedida; //": "14",
            objProd.Cantidad = objProduct.cantidad; //": "5.0",
            objProd.IdSubcategoria = objProduct.idSubcategoria; //": "82",
            objProd.IdFabricante = objProduct.idFabricante; //": "77",
            objProd.ImagePath = objProduct.pathSmallBitmap; //": "generico_01",
            objProd.CodigoDeBarras = objProduct.codigoBarras; //": "0006698491924",
            objProd.PrecioCompra = objProduct.precioCompra; //": "15.0",
            objProd.PrecioVenta = objProduct.precioVenta; //": "16.0",
            objProd.isAgranel = objProduct.isAgranel; //": "false",
            /**/
            objProd.IdDistribuidorExterno = objProduct.idDistribuidorExterno; //": "1459202859365-1",
            objProd.IdDistribuidorVM = objProduct.idDistribuidorVM; //": "0",
            objProd.ExistenciaMinima = objProduct.existenciaMinima; //": "5",
            objProd.ExistenciaOptima = objProduct.existenciaOptima; //": "5",
            /**/
            objProd.NumProdExistencia = objProduct.numProdExistencia; //": "5",
            objProd.Rotacion = objProduct.rotacion; //": "0.0",
            objProd.isFavorito = objProduct.favorito; //": "false"

            //No se usan con el nuevo cambio de BDs
            objProd.NumPiezasPaquete = 1; //": "0",
            // /**/objProd.selectedObjectAction = 0;//": "16.0",
            /**/
            objProd.PrecioSugerido = 0; //": "16.0",
            /**/
            objProd.PrecioVentaMercado = 0; //": "0.0",
            /**/
            objProd.isEnInventario = true; //objProduct.;//": "true",
            /**/
            objProd.isEnInventarioMayorista = false; //": "false",
            //console.log("Sync Inventario", objProd);

            var date = new Date();
            var fecha = date.getFullYear() + "-" + twoDigitNumber(date.getMonth() + 1) + "-" + twoDigitNumber(date.getDate()) + " " + twoDigitNumber(date.getHours()) + ":" + twoDigitNumber(date.getMinutes()) + ":" + twoDigitNumber(date.getSeconds()) + "." + date.getMilliseconds();

            var inventory = {};
            inventory.type = "producto";
            inventory.timeStamp = fecha;
            inventory.object = objProd;

            //Guardar Inventario para sincronizar
            var objSinc = {
                type: "inventario",
                timestamp: fecha,
                object: JSON.stringify(inventory)
            };
            //console.log("ObjectSincronice",JSON.stringify(objSinc),objSinc);

            var functionSuccess = function () {
                //SE AGREGA REGISTRO PARA CONTROLAR SINCRONIZACION DESDE EL SERVIDOR
                if (isSendSyncServer) {
                    //Se cambia el valor de numProdExistencia por la diferencia de inventario
                    objProd.NumProdExistencia = diffInventario;
                    var inventory = {};
                    inventory.type = "existencia";
                    inventory.timeStamp = fecha;
                    inventory.object = objProd;

                    var objSincronizarExistencia = {
                        type: "inventario",
                        timestamp: fecha,
                        object: JSON.stringify(inventory)
                    };
                    dbSql.insertRow("Synchronization", objSincronizarExistencia, function () {
                        console.log("Inventario listo para la sincronización");
                        $scope.sendInventory();
                    });
                } else {
                    console.log("Inventario listo para la sincronización");
                    $scope.sendInventory();
                }
            }
            dbSql.insertRow("Synchronization", objSinc, functionSuccess);
            //refrescar favoritos
            factoryDownload.service5();
        };

        $scope.getObjectProductInventoryToEditSinc = function (objProd, id, isSendSyncServer = false, diffInventario = 0) {
            //console.log("Funciton getObjectProductInventoryToEditSinc");
            var arrayColumns = ["cantidad", "codigoBarras", "descripcion", "existenciaMinima", "existenciaOptima", "id", "idDistribuidorExterno", "idDistribuidorVM", "idFabricante", "idSubcategoria", "idUnidadDeMedida", "pathSmallBitmap", "nombre", "numProdExistencia", "precioCompra", "precioVenta", "rotacion", "isAgranel", "favorito"];
            var condition = "id = ?";
            var arrayData = [id];
            var functionSuccess = function (tx, rs) {
                if (rs.rows.length > 0) {
                    var obj = rs.rows.item(0);
                    //console.log("getObjectProductInventoryToEditSinc Obj query: ",JSON.stringify(obj),obj,"objProdCambio: ",JSON.stringify(objProd),objProd);
                    for (var index in objProd) {
                        if (!objProd.hasOwnProperty(index)) continue;
                        obj[index] = objProd[index];
                    }
                    //console.log("MEZCLA getObjectProductInventoryToEditSinc Obj query: ",JSON.stringify(obj),obj,"objProdCambio: ",JSON.stringify(objProd),objProd);
                    $scope.sendTPVInventory(obj, isSendSyncServer, diffInventario);
                } else {
                    //console.log("No se encontro ese producto");
                }
            };
            var functionError = function () {
                //console.log("Error al obtener toda la información del producto modificado")
            }

            dbSql.selectRows("tb_inventario", arrayColumns, condition, arrayData, functionSuccess, functionError);
        };

        $scope.closesale = function () {
            //$("#mp-pusher").removeAttr( 'style' );

            $('#close-sale').modal('show');
        }

        $scope.modalPersonal = function () {
            //$("#mp-pusher").removeAttr( 'style' );

            $('#modal-personal').modal('show');
        }

        $scope.modalPersonalClose = function () {
            $('#modal-personal').modal('hide');
            //$("#mp-pusher").removeAttr( 'style' );

        }

        $scope.modalExito2 = function () {
            //$("#mp-pusher").removeAttr( 'style' );

            $rootScope.blockBackkeyDown = true;
            $('#modal-exito2').modal('show').on('hidden.bs.modal', function () {
                $rootScope.blockBackkeyDown = false;
            });
        }

        $scope.modalExitoClose2 = function () {
            $('#modal-exito2').modal('hide');
        }

        $scope.modalEfectivo = function () {

            $scope.efectivoCantidad = 0;
            $scope.calcularCambio();
            $rootScope.blockBackkeyDown = true;
            $rootScope.blockBackkeyDownAccion = 5;
            if (!$scope.$$phase) $scope.$apply();
            $('#modal-efectivo').modal('show').on('hidden.bs.modal', function () {
                if ($rootScope.blockBackkeyDownAccion != -1) {
                    $rootScope.blockBackkeyDown = false;
                }
            });
        }

        $scope.modalFiadoClose = function () {
            $('#modal-fiado').modal('hide');
        }
        $scope.modalEfectivoClose = function () {
            $('#modal-efectivo').modal('hide');
            $scope.efectivoCambio = 0;
        }

        $scope.cancelarVenta = function () {
            cleanSale($scope.venta);
        }

        $scope.reintentarVenta = function () {
            setTimeout(function () {
                switch ($scope.tipoCierre) {
                    case 1:
                        $scope.validaTotalesVenta();
                        break;
                    case 2:
                        $scope.validateSales('cobroRapido')
                        break;
                    case 3:
                        closeSaleTDC();
                        break;
                }
            }, 1000);
        }

        $scope.modalOfertasSinInternetClose = function () {
            $('#modal-ofertas-sin-internet').modal('hide');
        }

        $rootScope.$on("CallModalEfectivoClose", function () {
            $scope.modalEfectivoClose();
        });

        $scope.modalFormasPagoClose = function () {
            $('#modal-formasPago').modal('hide');
        }

        $scope.leerTarjeta = function () {
            $('#modal-comision-tarjeta').modal('hide');
            $(".download_text").html("Espere un momento por favor...");
            $('#modalLoading').modal('show');
            $scope.terminoProceso = 0;

            var manejarError = function (error) {
                $(".download_text").html("Actualizando Información");
                $('#modalLoading').modal('hide');
                if ($scope.terminoProceso == 1)
                    $scope.messageShow(" <strong>Error " + error + " , intenta más tarde", 5000);
            }

            $timeout(function () {
                if ($scope.terminoProceso == 0) {
                    $scope.terminoProceso = 1;
                    manejarError("tiempo agotado");
                }
            }, 1000 * 20);

            var successVersionInit = function (tx, rs) {
                try {
                    var version = "";
                    for (var i = 0; i < rs.rows.length; i++) {
                        version = rs.rows.item(i).versionCatalogos;
                    }
                    var fecha = new Date();
                    $scope.idVentaTDCTPV = parseInt(fecha.getTime() + "");
                    var refConfiguracionesTPV = firebase.database().ref("ConfiguracionTPV/tiempo_espera_TDC");
                    refConfiguracionesTPV.once("value", function (snapshot) {
                        var tiempoEspera = snapshot.val();
                        if (tiempoEspera == null) {
                            manejarError("falta información en servidor");
                        } else {
                            if ($scope.terminoProceso == 0) {
                                $scope.terminoProceso = 2;
                                manejarError();
                                var bndCVV = ($scope.bndTpvConfig && $scope.bndTpvConfig.inicioPagoElectronico) ? true : false;
                                if ($rootScope.isTPV) {
                                    /*PluginPuertosTPV.leerTarjeta($scope.infoSale.total, $scope.infoSale.total + $scope.comision, $scope.proveedorTDCTPV, infoService.idTienda, $scope.versionComisiones, infoService.key,
                                    infoService.idUsuarioOrigen, infoService.alias, $scope.idVentaTDCTPV, infoService.macAddress,
                                    infoService.versionApp, version, infoService.macAddress, urlPagoTarjetaTPV, tiempoEspera,bndCVV,
                                    function(data) {
                                      var transaccion = JSON.parse(data);
                                      if (transaccion.Approved) {
                                        closeSaleTDC();
                                        $scope.fillTicketPagoTarjeta(transaccion);
                                      } else {
                                        //transaccion declinada
                                      }
                                    });*/
                                }
                            }
                        }
                    });
                } catch (err) {
                    $scope.terminoProceso = 1;
                    manejarError("inesperado");
                }
            };

            dbSql.makeInDB('select versionCatalogos from VersionInformation;', null, successVersionInit, function () {
                $scope.terminoProceso = 1;
                manejarError("en base de datos");
            });
        };

        /**
         * Modal para seleccionar tipo de tarjeta
         */
        $scope.lectorExterno = {};
        $scope.showTypePaymentsTarget = function () {
            $scope.lectorExterno = {};
            $("#modal-typePaymentsTarget").modal("show");
            $scope.modalFormasPagoClose();
            // QPay: qPayConfirm
        }

        $scope.selectTypePaymentTarject = function (typeLector) {
            $("#modal-typePaymentsTarget").modal("hide");
            var itemQPayID = 1;//Cambiar por ID del catalogo
            if (typeLector.id == itemQPayID) {
                $scope.qPayConfirm();
            } else {
                if (!$scope.infoSale.isService) {
                    $scope.lectorExterno.lector = typeLector;
                    $scope.autorTarjectExtern();
                } else {
                    $scope.errorCallback('<strong> Algún articulo no se puede pagar con tarjeta de crédito </strong>');
                }
            }
        }

        $scope.autorTarjectExtern = function () {
            $("#modal-autoTarjectExtern").modal("show");
        }

        $scope.qPayConfirm = function () {
            if (!$rootScope.networkStatusConnection) {
                $scope.errorShow(" <strong>Favor de verificar su conexión a internet</strong>");
                return;
            }

            var continuePaymentWithCommisions = function () {
                var subTotal = 0;
                if ($scope.venta == 1) {
                    subTotal = $scope.total1;
                } else if ($scope.venta == 2) {
                    subTotal = $scope.total2;
                }
                var com = $scope.consultaComision(subTotal);
                var total = subTotal + com;

                $scope.totalVentaTDCqPay = total;
                $("#modal-qpayConfirm").modal("show");
            }
            //validar si las comisionesVentas esta vacio nos vamos a consultar.
            if (!$rootScope.comisionesDeVentas || Object.keys($rootScope.comisionesDeVentas).length === 0) {
                /**
                * Obtener comisiones 
                * Se relaiza consulta para obtener las comisiones de qpay a firebase
                * @return Promesa que indica un Object en caso de obtener las comisiones
                */
                $(".download_text").html("Cargando comisiones...");
                $('#modalLoading').modal('show');
                $rootScope.getQpayCommission().then(function (res) {
                    console.log('comisiones cargadas');
                    $rootScope.comisionesDeVentas = res.comisiones;
                    $rootScope.proveedorDeVentas = res.proveedor;
                    $rootScope.versionComisiones = res.versionComisiones;

                    $scope.condicionCliente = $rootScope.comisionesDeVentas.condicionCliente;
                    $scope.comisionCliente = $rootScope.comisionesDeVentas.comisionCliente;
                    $scope.porcentajeComison = $rootScope.comisionesDeVentas.porcentajeComison;
                    $scope.proveedorTDCTPV = $rootScope.proveedorDeVentas;
                    $scope.versionComisiones = $rootScope.versionComisiones;
                    $('#modalLoading').modal('hide');
                    continuePaymentWithCommisions();
                }, function (err) {
                    $scope.errorShow(" <strong>Error</strong> No es posible cargar las comisiones para continuar con el pago. Verifique su conexión a internet");
                    $rootScope.comisionesDeVentas = {};
                    $('#modalLoading').modal('hide');
                });
            } else {
                continuePaymentWithCommisions();
            }
        };

        /*
        * Funcion para verificar el dispositivo y generar el cobro con tarjeta, TPV, WPOS o Movil
        */

        $scope.pagoConTarjetaAceptado = function (isQpay, isBullpocket) {
            if ($rootScope.networkStatusConnection) {
                if (isQpay) {
                    $scope.procesoQpay = true;
                    $scope.pagoEnSmartphone();
                } else if (isBullpocket) {
                    $scope.pagoBillpocket = true;
                    $scope.pagoEnSmartphoneBillpocket();
                }
                $scope.modalFormasPagoClose();
            } else {
                $scope.errorShow(" <strong>Favor de verificar su conexión a internet</strong>");
            }
        };

        /***********************************************************************
         * Funcione de vaidacion de dispositivo
         ***********************************************************************/

        $scope.initQpay = function () {
            //se va autilizar favor de no borrar
        };

        $scope.callbackDispositivoDesconectado = function (res) {
            console.log('**** Qpay **** Se desconecta dispositivo ', res);
        };


        /***********************************************************************
         * INICIA Funcione BILLPOCKET 
         ***********************************************************************/

        $scope.pagoBillpocket = false;
        /*
        * Funcion para uso de Billpocket
        */
        $scope.transaccionBillpocketEnProceso = false;
        $scope.pagoEnSmartphoneBillpocket = function () {
            if (!$scope.transaccionBillpocketEnProceso) {
                $scope.transaccionBillpocketEnProceso = true;
                //Proceso de calculo
                var sale;
                var total;
                var com;
                var subTotal;

                if ($scope.venta == 1) {
                    sale = $scope.venta1;
                    $scope.totalOfertaTicket = $scope.ofertas1.totalDicount;
                    total = $scope.total1;
                } else if ($scope.venta == 2) {
                    sale = $scope.venta2;
                    $scope.totalOfertaTicket = $scope.ofertas2.totalDicount;
                    total = $scope.total2;
                }
                $scope.totalBillPocket = total;

                $scope.descripcionProductosQpay = $scope.creaArregloProductosQpay(sale);

                $('#modalLoading').modal('hide');
                com = $scope.consultaComision(total);
                subTotal = total;
                $scope.subtotalQpay = subTotal.toString();
                total = total + com;
                var fecha = new Date();
                var fechaMilisegundos = fecha.getTime();
                var idTiendaCeros = $scope.agregarCerosIzq(idTienda, 7);
                var referencia = fechaMilisegundos + 'VM' + idTiendaCeros;
                $scope.referenciaTransferenciaQpay = fechaMilisegundos;

                BillpocketPlugin.doSale(
                    [{
                        "amount": total,
                        "identifier": referencia,
                        "description": "",
                        "TOKEN_DEVICE": TOKEN_DEVICE_BILLPOCKET,
                        "userToken": $rootScope.userTokenBP
                    }], $scope.callBackRealizaTransaccionBillpocket, $scope.errorCallbackBillpocket);

                sale = null;
                total = null;
                com = null;
                subTotal = null;
            }

        };

        /*
        * Función de error plugin Billpocket
        */
        $scope.errorCallbackBillpocket = function (err) {
            $scope.transaccionBillpocketEnProceso = false;
            $scope.pagoBillpocket = false;

            if (err === 'No se encontró el app de BillPocket.') {//Sin app de BillPocket
                window.open("market://details?id=com.billpocket.billpocket", "_system");
            } else {
                $scope.messageShow(" <strong>¡Ups!</strong> Error en el proceso de cobro." + err, 3000);
            }
        }


        /*
        * Función de Success de BillPocket
        */
        $scope.callBackRealizaTransaccionBillpocket = function (objTDC) {
            //         TransactionID: "45779"
            // Authorization: "BP8136"
            // AccountType: "DEBIT"
            // Amount: "28.00"
            // AppLabel: "VISA DEBITO"
            // CardNumber: "7596"
            // CardType: "VISA"
            // DateTime: "2020-03-06 10:42"
            // IssuingBank: "BANORTE"
            // Arqc: "5A864BBF5A467FDE"
            // Aid: "A0000000031010"
            console.log(objTDC);
            if (!objTDC.TransactionID || !objTDC.Authorization)
                return $scope.errorCallback("Error, Operación no autorizada.");

            $scope.imagenFirma = "";
            $scope.correoClienteEnvioVoucher = "";
            $scope.transaccionQpay = {};
            $scope.transaccionQpayEnProceso = false;

            $scope.transaccionQpay = objTDC;
            if (!$scope.$$phase) $scope.$apply();
            $scope.errorShow("<strong> Transacción exitosa. </strong>");

            //Esto se tiene que borrar

            $scope.comisionVenta = $scope.consultaComision($scope.totalBillPocket);

            $scope.ticketInfo = objTDC;
            /*Se agrega el nombre de la aifiliación manualmente*/
            $scope.ticketInfo.NombreAfiliacion = "OPERACIONES EN LINEA";
            $scope.ticketInfo.comisionDeVenta = $scope.comisionVenta;
            $scope.numeroTransaccion = objTDC.TransactionID;
            if (objTDC.DateTime != "") {
                let dataDate = objTDC.DateTime.trim().split(" ");
                if (dataDate.length > 1) {
                    $scope.horaTransaccion = dataDate[1];
                    $scope.fechaTransaccion = dataDate[0];
                }
            }
            $scope.codigoAprobacion = objTDC.Authorization;
            $scope.correoClienteEnvioVoucher = '';

            closeSaleTDC();
        }

        /***********************************************************************
         * FIN Funcione BILLPOCKET 
         ***********************************************************************/


        $scope.pagoEnSmartphone = function () {
            $scope.contadorIntentosQpay = 0;
            $(".download_text").html("Buscando dispositivos bluetooth");
            $('#modalLoading').modal('show');
            qPayVM.qpayInitListenerDesconectDevice($scope.dispositivoDesconectado, $scope.errorCallback);
            qPayVM.qpayMethods([{
                'ambiente': qpayEnvironment,
                'conexionUSB': $scope.tpvPagoQpay
            }], 'initEnvironment', $scope.mensajesTransaccion, $scope.errorCallback);
            if ($rootScope.dispositivoQpayConectado)
                return $scope.leerTarjetaDeCreditoQpay();

            qPayVM.qpayMethods([{}], 'qpObtenDispositivos', $scope.callbackMuestraDispositivos, $scope.errorCallback);
        };

        $scope.desconectarQpay = function () {
            $scope.isQpay = false;
            $scope.transaccionQpayEnProceso = false;
            if (!$scope.$$phase) $scope.$apply();
            localStorage.setItem("transaccionQpayEnProceso", "false");


            $rootScope.dispositivoQpayConectado = false;
            $scope.procesoQpay = false;
            qPayVM.qpayMethods(null, 'qpDetenerEscaneo');

            // if(!$rootScope.isTPV){
            qPayVM.qpayMethods(null, 'qpDesconectaDispositivo');
            // }
            $('#modalPagoTDCqPay').modal('hide');
        }

        /***********************************************************************
         * Funciones de Qpay
         ************************************************************************
         * Aqui se encuentran las funciones y callbacks de qPay
         ***********************************************************************/

        $scope.mensajesTransaccion = function (res) {
            $('#mensajesTDCProcessqPay').html('');
            $('#mensajesTDCProcessqPay').html(res);

            if (res == 'Inserte/Deslice tarjeta' && $scope.contadorIntentosQpay >= 3) {
                $('#mensajesTDCProcessqPay').html('Deslice tarjeta');
            }

            if (res == "Realizando reversa") {
                $('#mensajesTDCProcessqPay').html('Se canceló la operación por retirar la tarjeta.');
            }

            if (res == "Batería baja")
                return $scope.errorShow("<strong>Bateria del lector baja</strong>");
            var porcentajeTransaccion = 0;
            switch (res) {
                case 'Realizando transacción':
                    porcentajeTransaccion = 0;
                    break;
                case 'Inserte/Deslice tarjeta':
                    porcentajeTransaccion = 0;
                    break;
                case 'Procesando tarjeta':
                    porcentajeTransaccion = 30;
                    break;
                case 'Solicitando información al servidor':
                    porcentajeTransaccion = 60;
                    break;
                case 'Contactando al banco':
                    porcentajeTransaccion = 90;
                    break;
            }

            $('#barTDCqPay').animate({
                width: porcentajeTransaccion + '%'
            }, 1500);
            if (!$scope.$$phase) $scope.$apply();
        };

        $scope.callbackMuestraDispositivos = function (res) {
            $scope.checkBluetooth = false;
            $scope.dispositivosEncontrados = [];
            let cont = 0;
            let dispostivos = JSON.parse(res);
            if (dispostivos && dispostivos.length > 0) {
                dispostivos.forEach(function (disp) {
                    cont++;
                    let dispositivo = {
                        "id": cont,
                        "name": disp
                    }
                    $scope.dispositivosEncontrados.push(dispositivo);
                });
            }

            $timeout(function () {
                $('#modalLoading').modal('hide');
                $('#modalCargaDispositivos').modal('show');
            }, 1500);
        };

        $scope.seleccionarDispositivo = function (dispositivo) {
            $('#modalLoading').modal('show');
            $(".download_text").html("Conectando dispositivo bluetooth");
            $scope.idDispositivo = dispositivo;
            var dispSeleccionado = $scope.dispositivosEncontrados.indexOf($scope.idDispositivo);
            qPayVM.qpayMethods([{
                'device': dispSeleccionado
            }], 'qpConectaDispositivo', $scope.callBackDispositivoConectado, function (err) {
                $scope.errorCallback(err);
                $('#modalLoading').modal('hide');
                $(".download_text").html("Actualizando Información");
            });
            $('#modalCargaDispositivos').modal('hide');
        };

        $scope.callBackDispositivoConectado = function (res) {
            $rootScope.dispositivoQpayConectado = true;
            $scope.checkBluetooth = true;
            $('#modalLoading').modal('hide');
            $scope.errorShow("<strong>" + res + "</strong>");
            $scope.bndshowPagar = true;
            $scope.qpayServiceRealizaTransaccion = {};
            $scope.leerTarjetaDeCreditoQpay();
        };

        $scope.transaccionQpayEnProceso = false;
        if (!$scope.$$phase) $scope.$apply();
        localStorage.setItem("transaccionQpayEnProceso", "false");
        //bandera boton back 0 es false
        $rootScope.blockBackkeyDownImportant = false;
        $scope.leerTarjetaDeCreditoQpay = function () {
            if ($scope.transaccionQpayEnProceso) {
                return;
            }
            $scope.transaccionQpayEnProceso = true;
            if (!$scope.$$phase) $scope.$apply();
            localStorage.setItem("transaccionQpayEnProceso", "true");
            $('#modalLoading').modal('hide');

            timeoutTDC = $timeout(function () {
                var sale;
                var total;
                var com;
                var subTotal;
                var amount;
                var ofertaTotal;

                if ($scope.venta == 1) {
                    sale = $scope.venta1;
                    ofertaTotal = $scope.ofertas1.totalDicount;
                    total = $scope.total1;
                } else if ($scope.venta == 2) {
                    sale = $scope.venta2;
                    ofertaTotal = $scope.ofertas2.totalDicount;
                    total = $scope.total2;
                }

                $scope.totalOfertaTicket = ofertaTotal;
                $scope.descripcionProductosQpay = $scope.creaArregloProductosQpay(sale);
                amount = total;

                var com = $scope.consultaComision(total);

                if (isNaN(com)) {
                    $('#modalLoading').modal('show');
                    $(".download_text").html("Consultando comisiones por favor espere");
                    $rootScope.getQpayCommission().then(function (res) {
                        console.log('qpay res de comisiones ', res);
                        $('#modalLoading').modal('hide');
                        $scope.condicionCliente = res.comisiones.condicionCliente;
                        $scope.comisionCliente = res.comisiones.comisionCliente;
                        $scope.porcentajeComison = res.comisiones.porcentajeComison;
                        $rootScope.comisionesDeVentas = res.comisiones;
                        $rootScope.comisionesDeVentas = res.proveedorDeVentas;
                        $rootScope.comisionesDeVentas = res.versionComisiones;
                        var com = $scope.consultaComision(total);
                        subTotal = total;
                        $scope.subtotalQpay = subTotal.toString();
                        //banderas para bloquear boton back y validación para no abrirla dos veces
                        if (!$('#modalPagoTDCqPay').hasClass("in")) {
                            $rootScope.blockBackkeyDownImportant = true;
                            $('#modalPagoTDCqPay').modal({
                                backdrop: 'static',
                                keyboard: false
                            }).on('hidden.bs.modal', function () {
                                $scope.contadorIntentosQpay = 0;
                                if ($rootScope.isTPV || $rootScope.isGhia)
                                    $rootScope.blockBackkeyDownImportant = false;
                            });
                        }
                        $('#subTotalModalqPay').text("$" + subTotal.toFixed(2));
                        $('#comisionModalqPay').text("$" + com.toFixed(2));
                        total = total + com;
                        $('#totalModalqPay').text("$" + total.toFixed(2));
                        var elem = document.getElementById("barTDCqPay");
                        var stopProgress = false;
                        var toDefer = 0;
                        var plan = 0;
                        var paymenNumbers = 0;
                        var fecha = new Date();
                        var fechaMilisegundos = fecha.getTime();
                        var idTiendaCeros = $scope.agregarCerosIzq(idTienda, 7);
                        var referencia = fechaMilisegundos + 'VM' + idTiendaCeros;
                        $scope.referenciaTransferenciaQpay = fechaMilisegundos;
                        document.getElementById("progressTDCqPay").style.display = '';

                        $('#mensajesTDCProcess').text("Procesando los datos");
                        $('#mensajesTDCProcess').text("Realizando Operación");
                        $scope.totalQpay = total;

                        var metodoQpay = "qpRealizaTransaccion";
                        if ($scope.contadorIntentosQpay >= 3) {
                            metodoQpay = "qpRealizaTransaccionFallback";
                        }
                        if ($scope.bndshowPagar) {
                            $('#mensajesTDCProcessqPay').html("Seleccione PAGAR para continuar.");
                            $('#barTDCqPay').animate({
                                width: '0%'
                            });
                            $scope.qpayServiceRealizaTransaccion.metodoQpay = metodoQpay;
                            $scope.qpayServiceRealizaTransaccion.param = [{
                                'total': total,
                                'reference': referencia,
                                'toDefer': toDefer,
                                'plan': plan,
                                'paymenNumbers': paymenNumbers
                            }];
                        } else {
                            qPayVM.qpayMethods([{
                                'total': total,
                                'reference': referencia,
                                'toDefer': toDefer,
                                'plan': plan,
                                'paymenNumbers': paymenNumbers
                            }], metodoQpay, $scope.callBackRealizaTransaccion, $scope.errorCallback);
                        }

                        sale = null;
                        total = null;
                        com = null;
                        subTotal = null;
                    }, function () {
                        $scope.transaccionQpayEnProceso = false;
                        if (!$scope.$$phase) $scope.$apply();
                        localStorage.setItem("transaccionQpayEnProceso", "false");
                        $('#modalLoading').modal('hide');
                        return $scope.errorShow(" <strong>Error al cargar las comisiones, verificar su conexión a internet</strong>");
                    });
                } else {
                    $('#modalLoading').modal('hide');
                    var com = $scope.consultaComision(total);
                    subTotal = total;
                    $scope.subtotalQpay = subTotal.toString();
                    //banderas para bloquear boton back y validación para no abrirla dos veces
                    if (!$('#modalPagoTDCqPay').hasClass("in")) {
                        $rootScope.blockBackkeyDownImportant = true;
                        $('#modalPagoTDCqPay').modal({
                            backdrop: 'static',
                            keyboard: false
                        }).on('hidden.bs.modal', function () {
                            $scope.contadorIntentosQpay = 0;
                            if ($rootScope.isTPV || $rootScope.isGhia)
                                $rootScope.blockBackkeyDownImportant = false;
                        });
                    }
                    $('#subTotalModalqPay').text("$" + subTotal.toFixed(2));
                    $('#comisionModalqPay').text("$" + com.toFixed(2));
                    total = total + com;
                    $('#totalModalqPay').text("$" + total.toFixed(2));
                    var elem = document.getElementById("barTDCqPay");
                    var stopProgress = false;
                    var toDefer = 0;
                    var plan = 0;
                    var paymenNumbers = 0;
                    var fecha = new Date();
                    var fechaMilisegundos = fecha.getTime();
                    var idTiendaCeros = $scope.agregarCerosIzq(idTienda, 7);
                    var referencia = fechaMilisegundos + 'VM' + idTiendaCeros;
                    $scope.referenciaTransferenciaQpay = fechaMilisegundos;
                    document.getElementById("progressTDCqPay").style.display = '';

                    var metodoQpay = "qpRealizaTransaccion";
                    if ($scope.contadorIntentosQpay >= 3) {
                        metodoQpay = "qpRealizaTransaccionFallback";
                    }
                    if ($scope.bndshowPagar) {
                        $('#mensajesTDCProcessqPay').html("Seleccione PAGAR para continuar.");
                        $('#barTDCqPay').animate({
                            width: '0%'
                        });
                        $scope.qpayServiceRealizaTransaccion.metodoQpay = metodoQpay;
                        $scope.qpayServiceRealizaTransaccion.param = [{
                            'total': total,
                            'reference': referencia,
                            'toDefer': toDefer,
                            'plan': plan,
                            'paymenNumbers': paymenNumbers
                        }];
                    } else {
                        qPayVM.qpayMethods([{
                            'total': total,
                            'reference': referencia,
                            'toDefer': toDefer,
                            'plan': plan,
                            'paymenNumbers': paymenNumbers
                        }], metodoQpay, $scope.callBackRealizaTransaccion, $scope.errorCallback);
                    }


                    sale = null;
                    total = null;
                    com = null;
                    subTotal = null;
                }

            }, 200);
        };

        $scope.btnIniciaRealizaTransaccion = function () {
            $scope.bndshowPagar = false;
            qPayVM.qpayMethods($scope.qpayServiceRealizaTransaccion.param, $scope.qpayServiceRealizaTransaccion.metodoQpay, $scope.callBackRealizaTransaccion, $scope.errorCallback);
            $scope.qpayServiceRealizaTransaccion = {};
        }

        $scope.callBackRealizaTransaccion = function (res) {
            objTDC = JSON.parse(res);
            if (objTDC.CodigoTransaccion != "10000")
                return $scope.errorCallback(objTDC.DescripcionCodigo);

            $scope.imagenFirma = "";
            $scope.correoClienteEnvioVoucher = "";
            $scope.transaccionQpay = {};
            $scope.transaccionQpayEnProceso = false;

            localStorage.setItem("transaccionQpayEnProceso", "false");

            stopProgress = true;
            $scope.transaccionQpay = objTDC;
            if (!$scope.$$phase) $scope.$apply();
            $scope.errorShow("<strong>" + objTDC.DescripcionCodigo + "</strong>");

            //Esto se tiene que borrar

            $scope.comisionVenta = $scope.consultaComision($scope.totalQpay);

            $scope.ticketInfo = objTDC;
            /*Se agrega el nombre de la aifiliación manualmente*/
            $scope.ticketInfo.NombreAfiliacion = "OPERACIONES EN LINEA";
            $scope.ticketInfo.comisionDeVenta = $scope.comisionVenta;
            $scope.numeroTransaccion = objTDC.NumeroTransaccion;
            $scope.horaTransaccion = objTDC.HoraTransaccion;
            $scope.codigoAprobacion = objTDC.CodigoAprobacion;
            $scope.fechaTransaccion = objTDC.FechaTransaccion;
            $scope.isQpay = true;
            if ($rootScope.isTPV || $rootScope.isGhia || $rootScope.isTPVSmartPOS) {
                $('#modalPagoTDCqPay').modal('hide');
                $scope.modalQpay = true;
                closeSaleTDC();
            } else if (($scope.transaccionQpay && $scope.transaccionQpay.CVM == "AUTORIZADO_MEDIANTE_FIRMA_ELECTRONICA") || parseFloat($scope.ticketInfo.Monto) <= $scope.montoQPS) {
                $('#modalPagoTDCqPay').modal('hide');
                $scope.modalQpay = true;
                $scope.validacionEnvioDeVoucher();
            } else {
                $scope.loadImageCanvasWithWatermark(objTDC.CodigoAprobacion, objTDC.FechaTransaccion + " " + objTDC.HoraTransaccion, $scope.ticketInfo.NombreAfiliacion);
                $scope.createSign();
            }

        };

        /***********************************************************************
         * Funciones para guardar datos
         ************************************************************************
         * Aqui se encuentran las funciones ya antes creadas para gaurdar los
         * datos de la transaccion en nuestra base de datos
         ***********************************************************************/

        $scope.guardarTransaccionEnVm = function () {
            if ($scope.transaccionQpay !== {}) {
                //console.log("envia a guardar transaccion");
                getNewParamServiceThread($scope.errorCallback, $scope.getNewParamServiceThreadSuccess, keytransactionMovile);
            }
        };

        $scope.getNewParamServiceThreadSuccess = function (res) {
            console.log("qpay res", res);
            $scope.infoTicketQpay = {};

            $scope.parseaProductosParaEnviar();
            $scope.paramQpayService = res;
            var transaccionQpay = $scope.transaccionQpay;
            var totalTransaccion = transaccionQpay.Monto;
            console.log("transaccionQpay", transaccionQpay);
            var contenido = {};
            var productos = [];
            $.each($scope.arregloProductosQpay, function (indexPro, valuePRo) {
                var existeProductoList = false;
                $.each(productos, function (index, value) {
                    if (value.descripcion == valuePRo.descripcion && value.precioUnitario == valuePRo.precioUnitario) {
                        existeProductoList = true;
                        value.cantidad += parseFloat(valuePRo.cantidad);
                        value.importe = parseFloat(value.importe) + parseFloat(valuePRo.importe);
                    }
                });

                if (!existeProductoList) {
                    productos.push(valuePRo);
                }
            });
            $scope.infoTicketQpay.productos = productos;
            var direccionTienda = "Laguna de Terminos 221 L04<br/>" + "Col. Granada<br/>" + "Miguel Hidalgo CDMX<br/>" + "C.P.: 11520";
            if (infoService.ubicacion && infoService.ubicacion.estado) {
                direccionTienda = infoService.ubicacion.calle + " No. " + infoService.ubicacion.numero + "<br/>" + "Col. " + infoService.ubicacion.colonia + "<br/>" + infoService.ubicacion.ciudad + " " + infoService.ubicacion.estado + "<br/>" + "C.P.: " + infoService.ubicacion.cp;
            }
            var objDetallePedido = {
                "tienda": $scope.ticketInfo.nombreMacario,
                "subtotal": $scope.subtotalQpay,
                "comision": $scope.ticketInfo.objVenta.comision,
                "total": transaccionQpay.Monto,
                "transaccion": "Aprobada",
                "fecha": transaccionQpay.FechaTransaccion,
                "hora": transaccionQpay.HoraTransaccion,
                "numeroTransaccion": transaccionQpay.NumeroTransaccion,
                "autorizacion": transaccionQpay.CodigoAprobacion,
                "arqc": transaccionQpay.ARQC,
                "aid": transaccionQpay.AID,
                "referenciaAutorizador": transaccionQpay.Referencia,
                "referenciaBanco": transaccionQpay.ReferenciaBanco,
                "folioVenta": $scope.ticketInfo.objVenta.id,
                "tsi": transaccionQpay.TSI,
                "banEmisor": transaccionQpay.BancoEmisor,
                "marcaTarjeta": transaccionQpay.MarcaTarjeta,
                "firma": $scope.imagenFirma,
                "nombreTarjetahabiente": transaccionQpay.Titular,
                "tipoDePago": "TDC/TDD",
                "direccion": "Av. Ejercito Nacional No. 351 Piso 5 Colonia Granada Delegación Miguel Hidalgo CP 11520 Mexico DF.",
                "pieCorreo": "Gracias por su compra<br>",
                "vigencia": transaccionQpay.Vigencia,
                "terminalID": transaccionQpay.TerminalID,
                "numeroControl": transaccionQpay.NumeroControl,
                "tvr": transaccionQpay.TVR,
                "apn": transaccionQpay.APN,
                "afiliacion": transaccionQpay.Afiliacion,
                "banco": "BANORTE",
                "digitosTarjeta": transaccionQpay.DigitosTarjeta,
                "CVM": transaccionQpay.CVM,
                "direccionTienda": direccionTienda,
                "nombreAfiliacion": $scope.ticketInfo.NombreAfiliacion,
                "tipoTarjeta": $scope.ticketInfo.TipoTarjeta,
                "amex": $scope.ticketInfo.AMEX,
                "productos": productos
            }
            console.log("qpay objDetallePedido", objDetallePedido);
            var detallePedido = {
                Voucher: $scope.correoClienteEnvioVoucher != "" ? objDetallePedido : {}
            };
            var objArrQpay = {
                "AID": transaccionQpay.AID,
                "Referencia": transaccionQpay.Referencia,
                "CodigoTransaccion": transaccionQpay.CodigoTransaccion,
                "DigitosTarjeta": transaccionQpay.DigitosTarjeta,
                "MarcaTarjeta": transaccionQpay.MarcaTarjeta,
                "NumeroTransaccion": transaccionQpay.NumeroTransaccion,
                "Titular": (transaccionQpay.Titular) ? transaccionQpay.Titular : "No Disponible",
                "CVM": transaccionQpay.CVM,
                "TSI": transaccionQpay.TSI,
                "HoraTransaccion": transaccionQpay.HoraTransaccion,
                "FechaTransaccion": transaccionQpay.FechaTransaccion,
                "DescripcionCodigo": transaccionQpay.DescripcionCodigo,
                "Monto": transaccionQpay.Monto,
                "ARQC": transaccionQpay.ARQC,
                "CodigoAprobacion": transaccionQpay.CodigoAprobacion,
                "subtotal": $scope.subtotalQpay,
                "BancoEmisor": transaccionQpay.BancoEmisor,
                "TipoOperacion": "V",
                "Email": $scope.correoClienteEnvioVoucher,
                "Voucher": detallePedido.Voucher
            };
            var QPay = [objArrQpay];
            var ListaQPay = {
                QPay
            };
            var InfoTransaccion = {
                "name": "",
                "type": "EQY",
                "idTipoPago": "2",
                "idTransSwitch": generateIdTransaction(infoService.idUsuarioOrigen)
            };
            var Transaccion = {
                "Transaccion": {
                    InfoTransaccion,
                    versionComisiones,
                    ListaQPay
                }
            };
            console.log('qpay Transaccion ', Transaccion);
            var totalDescuento = 0;
            $.each($scope.ofertas, function (index, value) {
                totalDescuento += parseFloat(value.totalDiscount);
            });
            var montoTotalQPay = parseFloat(totalTransaccion);
            var subtotal = montoTotalQPay * 25 / 29;
            subtotal = parseFloat(subtotal.toFixed(2));
            var iva = montoTotalQPay - subtotal;
            objDetallePedido.descuento = totalDescuento;
            objDetallePedido.iva = iva.toFixed(2);
            objDetallePedido.subtotal = subtotal;
            objDetallePedido.total = montoTotalQPay.toFixed(2);
            objDetallePedido.vendedor = (infoService.usuarioCajero) ? infoService.usuarioCajero : "Administrador";
            objDetallePedido.esFiado = "none";
            objDetallePedido.cliente = "";
            $scope.infoTicketQpay.total = montoTotalQPay.toFixed(2);
            $scope.infoTicketQpay.descuento = totalDescuento.toFixed(2);
            $scope.dataEnvioQpay = objDetallePedido;
            if ($scope.correoClienteEnvioVoucher != "")
                $scope.envioComprobanteQPay(objDetallePedido, $scope.correoClienteEnvioVoucher);
            $scope.transaccionQpayDB = objArrQpay;
            encriptarThread(JSON.stringify(Transaccion), $scope.encriptarThreadSuccess, $scope.errorCallbackSaveQpay, null, null, infoService.key);
            $scope.transaccionQpay = {};
            if (!$scope.$$phase) $scope.$apply();
        };

        $scope.errorCallbackSaveQpay = function () {
            $scope.errorCallback();
            var objQpay = {
                type: "transaccionQpay",
                timestamp: 0,
                object: JSON.stringify($scope.transaccionQpayDB)
            };
            dbSql.insertRow("Synchronization", objQpay, $scope.sincronizacionDblocal);
            $scope.sincronizacionDblocal();
            $scope.finalizaSaveGuardadoVentaQpay();
        };

        $scope.encriptarThreadSuccess = function (contenidoEncriptado) {
            var requestService = {
                "request": {
                    "param": $scope.paramQpayService,
                    "cont": contenidoEncriptado,
                    "@xmlns": "http://xml.netbeans.org/schema/genericEntranceSchema"
                }
            };
            servicioPOSTMovil(JSON.stringify(requestService), $scope.servicioPOSTMovilSuccess, $scope.errorCallbackSaveQpay, "Pago de Servicios");
        };

        $scope.servicioPOSTMovilSuccess = function (res) {
            if (res && res.response && res.response.error) {
                $scope.errorCallbackDesencriptarQpay();
            } else {
                desencriptarThread(res.response.msg, $scope.desencriptarThreadSuccess, $scope.errorCallbackDesencriptarQpay, null, null, infoService.key);
            }

        };

        $scope.errorCallbackDesencriptarQpay = function () {
            var objQpay = {
                type: "transaccionQpay",
                timestamp: 0,
                object: JSON.stringify($scope.transaccionQpayDB)
            };
            dbSql.insertRow("Synchronization", objQpay, $scope.sincronizacionDblocal);
            $scope.sincronizacionDblocal();
            $scope.finalizaSaveGuardadoVentaQpay();
        };

        $scope.desencriptarThreadSuccess = function (res) {
            var transaccion = JSON.parse(res).Transaccion;
            if (typeof transaccion != "undefined" && transaccion.versionComisiones != versionComisiones) {
                //console.log("value variable versionComisiones: ", versionComisiones);
                versionComisiones = transaccion.versionComisiones;
                datasTest = {
                    versionComisiones: versionComisiones
                };
                var fchangeVersion = function () {
                    console.log("SECCESS cambio de version");
                }
                dbSql.updateRows("VersionInformation", datasTest, [], [], fchangeVersion);
                //console.log("change variable versionComisiones: ", versionComisiones);
                $scope.guardarTransaccionEnVm();
            } else {
                var transaccion = JSON.parse(res).ListaTransacciones;
                $scope.transaccionesServicioVMQpay = transaccion;

                var transaccionesServicioVMQpayArray = null;
                if (Array.isArray($scope.transaccionesServicioVMQpay.TransaccionQPay))
                    transaccionesServicioVMQpayArray = $scope.transaccionesServicioVMQpay.TransaccionQPay;
                else
                    transaccionesServicioVMQpayArray = new Array($scope.transaccionesServicioVMQpay.TransaccionQPay);

                if (!transaccionesServicioVMQpayArray[0].guardada) {
                    var objQpay = {
                        type: "transaccionQpay",
                        timestamp: 0,
                        object: JSON.stringify($scope.transaccionQpayDB)
                    };
                    dbSql.insertRow("Synchronization", objQpay, $scope.sincronizacionDblocal, $scope.sincronizacionDblocal);
                }
                // $scope.sincronizacionDblocal();
                $scope.finalizaSaveGuardadoVentaQpay();

            }
        };

        $scope.sincronizacionDblocal = function () {
            var arrayColumns = ["*"];
            var condition = "type = ? LIMIT 30";
            var arrayData = ['transaccionQpay'];
            dbSql.selectRows("Synchronization", arrayColumns, condition, arrayData, $scope.selectRowsSuccess);
        };

        $scope.selectRowsSuccess = function (fx, res) {
            console.log('RES ', res);
        };

        $scope.createSign = function () {
            $('#modalPagoTDCqPay').modal('hide');

            //banderas para bloquear boton back y validación para no abrirla varias veces
            if (!$('#modalFirmaCliente').hasClass("in")) {
                $('#modalFirmaCliente').modal({
                    backdrop: 'static',
                    keyboard: false
                }).on('hidden.bs.modal', function () {
                    $rootScope.blockBackkeyDownImportant = false;
                });
            }

            var wrapper = document.getElementById("signature-pad"),
                clearButton = wrapper.querySelector("[data-action=clear]"),
                saveButton = wrapper.querySelector("[data-action=save]"),
                canvas = wrapper.querySelector("canvas"),
                signaturePad;
            $scope.signaturePad = new SignaturePad(canvas);
            window.onresize = $scope.resizeCanvas();
            $scope.resizeCanvas();
        };

        /***********************************************************************
         * Funciones para firma
         ************************************************************************
         * Aqui se encuentran las funciones que utiliza el plugin para poder
         * capturar la firma
         ***********************************************************************/

        $scope.resizeCanvas = function () {
            try {
                canvas = $scope.canvasWrapper.querySelector(".wrapper-de-canvas");
                var ratio = Math.max(window.devicePixelRatio || 1, 1);

                canvas.width = canvas.offsetWidth * ratio;
                canvas.height = canvas.offsetHeight * ratio;
            } catch (err) {
                console.log("Error en resizeCanvas", err);
            }
        };

        $scope.validacionEnvioDeVoucher = function () {
            $('#modalValidacionEnvioVoucher').modal({
                backdrop: 'static',
                keyboard: false
            }).on('hidden.bs.modal', function () {
                if (($scope.transaccionQpay && $scope.transaccionQpay.CVM == "AUTORIZADO_MEDIANTE_FIRMA_ELECTRONICA") || parseFloat($scope.ticketInfo.Monto) <= $scope.montoQPS)
                    $rootScope.blockBackkeyDownImportant = false;
            });
        };

        $scope.enviarVoucher = function (envioVoucher) {
            $scope.correoClienteEnvioVoucher = $("#correoClienteEnvioVoucher").val();

            if (envioVoucher) {
                if (!$scope.validaCorreo($scope.correoClienteEnvioVoucher)) {
                    $("#correoClienteEnvioVoucher").val("");
                    return $scope.errorShow("<strong>Error: Favor de poner un correo electrónico válido</strong>");
                }
            } else {
                $scope.correoClienteEnvioVoucher = '';
            }
            $("#correoClienteEnvioVoucher").val("");

            $('#modalValidacionEnvioVoucher').modal('hide');
            if (($scope.transaccionQpay && $scope.transaccionQpay.CVM == "AUTORIZADO_MEDIANTE_FIRMA_ELECTRONICA") || parseFloat($scope.ticketInfo.Monto) <= $scope.montoQPS)
                closeSaleTDC();
            else
                $scope.guardarFirma();
        };

        $scope.guardarFirma = function () {

            $scope.signature = $scope.signaturePad.toDataURL();
            if ($scope.signature) {
                var image = $scope.signature.split(",")[1];
                $scope.imagenFirma = $scope.signature.split(",")[1];
                var imageBase64 = 'iVBORw0KGgoAAAANSUhEUgAAASwAAACWCAYAAABkW7XSAAAEYklEQVR4Xu3UAQkAAAwCwdm/9HI83BLIOdw5AgQIRAQWySkmAQIEzmB5AgIEMgIGK1OVoAQIGCw/QIBARsBgZaoSlAABg+UHCBDICBisTFWCEiBgsPwAAQIZAYOVqUpQAgQMlh8gQCAjYLAyVQlKgIDB8gMECGQEDFamKkEJEDBYfoAAgYyAwcpUJSgBAgbLDxAgkBEwWJmqBCVAwGD5AQIEMgIGK1OVoAQIGCw/QIBARsBgZaoSlAABg+UHCBDICBisTFWCEiBgsPwAAQIZAYOVqUpQAgQMlh8gQCAjYLAyVQlKgIDB8gMECGQEDFamKkEJEDBYfoAAgYyAwcpUJSgBAgbLDxAgkBEwWJmqBCVAwGD5AQIEMgIGK1OVoAQIGCw/QIBARsBgZaoSlAABg+UHCBDICBisTFWCEiBgsPwAAQIZAYOVqUpQAgQMlh8gQCAjYLAyVQlKgIDB8gMECGQEDFamKkEJEDBYfoAAgYyAwcpUJSgBAgbLDxAgkBEwWJmqBCVAwGD5AQIEMgIGK1OVoAQIGCw/QIBARsBgZaoSlAABg+UHCBDICBisTFWCEiBgsPwAAQIZAYOVqUpQAgQMlh8gQCAjYLAyVQlKgIDB8gMECGQEDFamKkEJEDBYfoAAgYyAwcpUJSgBAgbLDxAgkBEwWJmqBCVAwGD5AQIEMgIGK1OVoAQIGCw/QIBARsBgZaoSlAABg+UHCBDICBisTFWCEiBgsPwAAQIZAYOVqUpQAgQMlh8gQCAjYLAyVQlKgIDB8gMECGQEDFamKkEJEDBYfoAAgYyAwcpUJSgBAgbLDxAgkBEwWJmqBCVAwGD5AQIEMgIGK1OVoAQIGCw/QIBARsBgZaoSlAABg+UHCBDICBisTFWCEiBgsPwAAQIZAYOVqUpQAgQMlh8gQCAjYLAyVQlKgIDB8gMECGQEDFamKkEJEDBYfoAAgYyAwcpUJSgBAgbLDxAgkBEwWJmqBCVAwGD5AQIEMgIGK1OVoAQIGCw/QIBARsBgZaoSlAABg+UHCBDICBisTFWCEiBgsPwAAQIZAYOVqUpQAgQMlh8gQCAjYLAyVQlKgIDB8gMECGQEDFamKkEJEDBYfoAAgYyAwcpUJSgBAgbLDxAgkBEwWJmqBCVAwGD5AQIEMgIGK1OVoAQIGCw/QIBARsBgZaoSlAABg+UHCBDICBisTFWCEiBgsPwAAQIZAYOVqUpQAgQMlh8gQCAjYLAyVQlKgIDB8gMECGQEDFamKkEJEDBYfoAAgYyAwcpUJSgBAgbLDxAgkBEwWJmqBCVAwGD5AQIEMgIGK1OVoAQIGCw/QIBARsBgZaoSlAABg+UHCBDICBisTFWCEiBgsPwAAQIZAYOVqUpQAgQMlh8gQCAjYLAyVQlKgIDB8gMECGQEDFamKkEJEDBYfoAAgYyAwcpUJSgBAgbLDxAgkBEwWJmqBCVAwGD5AQIEMgIGK1OVoAQIGCw/QIBARsBgZaoSlACBB1YxAJfjJb2jAAAAAElFTkSuQmCC';
                if (image == imageBase64 || image == $scope.imagenConMarcaDeAguaNulaBase64.split(",")[1])
                    return $scope.errorShow(" <strong>Favor de firmar</strong> ");

                $('#modalFirmaCliente').modal('hide');
                $('#modalLoadingInventario').modal('show');
                $(".download_text").html("Guardando firma");

                var imageArray = $scope.base64ToArrayBuffer(image);
                var jsonImage = {
                    imageArray
                };
                qPayVM.qpayMethods([{
                    'transactionNumber': $scope.numeroTransaccion,
                    'binSign': image,
                    'aprovationCode': $scope.codigoAprobacion,
                    'transactionDate': $scope.fechaTransaccion,
                    'transactionHour': $scope.horaTransaccion,
                    'voucher': 0
                    //}],'qpProcesaFirma',$scope.callBackRegresaFirma,$scope.errorCallback);
                }], 'qpProcesaFirma', $scope.callBackRegresaFirma, $scope.errorCallbackRegresaFirma);

            }
        };

        $scope.borrarFirma = function () {
            $scope.signaturePad.clear();
            var image = new Image();
            // Make sure the image is loaded first otherwise nothing will draw.
            image.src = $scope.imageWatermark;
            image.onload = function () {
                $scope.canvasFirmaCtx.drawImage(image, 0, 0);
                window.onresize = $scope.resizeCanvas;
                $scope.imagenConMarcaDeAguaNulaBase64 = $scope.signaturePad.toDataURL();
                $scope.resizeCanvas();
            }
        };

        $scope.callBackRegresaFirma = function (res) {
            closeSaleTDC();
        };

        $scope.errorCallbackRegresaFirma = function (err) {
            closeSaleTDC();
            $scope.errorCallback(err);
        };

        $scope.creaTicketQpay = function () {
            $timeout(function () {
                $('#imagenFirma').empty();
                var image = new Image();
                image.src = 'data:image/png;base64,' + $scope.imagenFirma;
                if ((!$rootScope.isTPV && !$rootScope.isGhia && !$rootScope.isTPVSmartPOS && $scope.transaccionQpay.CVM != 'AUTORIZADO_MEDIANTE_FIRMA_ELECTRONICA') && parseFloat($scope.ticketInfo.Monto) > $scope.montoQPS)
                    document.getElementById("imagenFirma").appendChild(image);
                $('#modalDescripcionPagoQpay').modal({
                    backdrop: 'static',
                    keyboard: false
                });
                if (!$scope.$$phase) $scope.$apply();
            }, 2000);
        };

        $scope.reintentarTransaccion = function () {
            var msg = $('#mensajesTDCProcessqPay').html();
            /*
            No es una tarjeta de chip = 3003
            No hay respuesta = 3005
            Transacción terminada por lector = 3008
            Transacción declinada por lector = 3009
            No es una tarjeta de chip = 3012
            Tarjeta no soportada = 3015
            Falta información obligatoria = 3016
            No existen aplicaciones en la tarjeta = 3017
            Datos inválidos en chip = 3018
            Error al seleccionar la aplicación de la tarjeta = 1031
            */
            if (/3003/.test(msg) || /3005/.test(msg) || /3008/.test(msg) || /3009/.test(msg) || /3012/.test(msg) ||
                /3015/.test(msg) || /3016/.test(msg) || /3017/.test(msg) || /3018/.test(msg) || /1031/.test(msg)) {
                $scope.contadorIntentosQpay++;
            }
            $scope.leerTarjetaDeCreditoQpay();
        };

        /***********************************************************************
         * Funciones generales Qpay
         ***********************************************************************
         * Qui estan las funciones generales que se utilizan por Qpay
         ***********************************************************************/

        $scope.parseaProductosParaEnviar = function () {
            var productos = $scope.descripcionProductosQpay;
            var arrayProductos = [];
            for (i = 0; i < productos.length; i++) {
                var producto = productos[i];
                var cantidad = 0;
                var precioUnitario = 0;

                if (!producto.isAgranel) {
                    cantidad = producto.piezas;
                    precioUnitario = (producto.totalComisionTarjeta / producto.piezas).toFixed(2);
                } else {
                    cantidad = producto.compradoGranel;//producto.descriptionGranel;
                    precioUnitario = (producto.totalComisionTarjeta / producto.compradoGranel).toFixed(2);
                }

                var objProducto = {
                    descripcion: producto.nombre,
                    cantidad: cantidad,
                    precioUnitario: precioUnitario,
                    importe: producto.totalComisionTarjeta
                }
                arrayProductos.push(objProducto);
            }
            $scope.arregloProductosQpay = arrayProductos;
        };

        $scope.base64ToArrayBuffer = function (base64) {
            var raw = window.atob(base64);
            var rawLength = raw.length;
            var array = new Uint8Array(new ArrayBuffer(rawLength));

            for (i = 0; i < rawLength; i++) {
                array[i] = raw.charCodeAt(i);
            }
            return array;
        };

        var contador1021 = 0;
        $scope.errorCallback = function (err) {
            $scope.transaccionQpayEnProceso = false;
            if (!$scope.$$phase) $scope.$apply();
            localStorage.setItem("transaccionQpayEnProceso", "false");

            console.log("qpay err", err);
            console.log("qpay contador", $scope.contadorIntentosQpay);

            if (/1025/.test(err)) {
                console.log("err 1025", err);
                $scope.callBackDispositivoConectado();
                return;
            }

            if (/1021/.test(err) && contador1021 == 0) {
                console.log("err 1021", err);
                contador1021++;
                $scope.seleccionarDispositivo($scope.idDispositivo);
                return;
            }

            if (/3002/.test(err) && $scope.contadorIntentosQpay == 0) {
                $scope.leerTarjetaDeCreditoQpay();
            }

            if (err)
                var errorConectividadQpay = err.search("3035");
            else
                var errorConectividadQpay = -1;

            var msg = '';
            switch (err) {
                case 'Do+not+honor':
                    msg = 'Transacción declinada'
                    break;
                case 'Invalid+card+number':
                    msg = 'Número de tarjeta inválido'
                    break;
                case 'Expired+card':
                    msg = 'Tarjeta expirada'
                    break;
                case 'Transacion+rejected.+Use+chip+reader+slot':
                    msg = "Transacción rechazada";
                    err = msg;
                    break;
                default:
                    msg = 'Error en la transacción (' + err + ')'
            }
            $('#mensajesTDCProcessqPay').html('');
            $('#mensajesTDCProcessqPay').html(msg);
            $('#barTDCqPay').animate({
                width: '0%'
            });
            $scope.errorShow(" <strong>¡Ups!</strong> " + err);
            if (errorConectividadQpay > -1)
                $('#modalPagoTDCqPay').modal('hide');
        };

        $scope.agregarCerosIzq = function (number, length) {

            var my_string = '' + number;
            while (my_string.length < length) {
                my_string = '0' + my_string;
            }

            return my_string;

        }

        $scope.consultaComision = function (total) {
            var condicionCliente = $scope.condicionCliente;
            var comisionCliente = $scope.comisionCliente;
            var porcentajeComison = $scope.porcentajeComison;
            if (total < condicionCliente) {
                com = comisionCliente;
            } else {
                com = total * (porcentajeComison / 100);
            }
            com = (isNaN(com)) ? 0.00 : parseFloat(com).toFixed(2);
            return parseFloat(com);
        };

        $scope.creaArregloProductosQpay = function (sale) {
            var arrVenta = [];
            for (i = 0; i < sale.length; i++) {
                var item = sale[i];
                var objArrVenta = {
                    nombre: item.nombre,
                    piezas: item.numProdExistencia,
                    precio: item.precioVenta,
                    total: (item.precioVenta * item.numProdExistencia)
                };
                arrVenta.push(objArrVenta);
            };
            return arrVenta;
        };

        /***********************************************************************
         * Funciones listeners Qpay
         ***********************************************************************
         * Aqui encontramos las funciones que escucha lo que regresan las
         * funciones de Qpay
         ***********************************************************************/

        $scope.dispositivoDesconectado = function (res) {
            $('#modalPagoTDCqPay').modal('hide');
            $scope.desconectarQpay();
            $scope.errorShow(res);
        };

        /***********************************************************************
         * Funciones generales
         ***********************************************************************
         *  OJO! Aqui podemos encontrar funciones generales
         ***********************************************************************/

        $scope.validaCorreo = function (email) {
            var re = /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
            return re.test(email);
        };

        $scope.comisionPorDetalleDePedido = function (articulos, venta) {
            articulos;
            var comision = venta.comision;
            var total = (venta.total) + (venta.comision);
            var totalDeProductos = articulos.length;

            for (i = 0; i < totalDeProductos; i++) {
                var item = articulos[i];

                var totalProd = (comision * item.subtotal) / (total);
                item.totalComisionTarjeta = (totalProd + item.total).toFixed(2);
            }
            return articulos;
        };

        $scope.pagoEnPuntoVenta = function () {

            //console.log('Info service ',infoService);
            timeoutTDC = setTimeout(function () {
                var sale;
                var total;
                var com;
                var subTotal;
                var amount;
                if ($scope.venta == 1) {
                    sale = $scope.venta1;
                } else if ($scope.venta == 2) {
                    sale = $scope.venta2;
                } else {
                    sale = $scope.venta3;
                }

                var iterator = sale.length;
                total = 0;
                for (var i = 0; i < iterator; i++) {
                    total = total + (sale[i].numProdExistencia * sale[i].precioVenta);

                }

                amount = total;

                if (total < 37) {
                    com = 1.5;
                    $scope.comisionVenta = com;
                } else if (total > 37) {
                    com = total * .05;
                    $scope.comisionVenta = com;
                }

                subTotal = total;

                $('#modalPagoTDC').modal('show');
                $('#subTotalModal').text("$" + subTotal);
                $('#comisionModal').text("$" + com);
                total = total + com;
                $('#totalModal').text("$" + total);

                // Se llena todo para el servicio

                var idTransSwitchToCancel = infoService.idUsuarioOrigen;
                var idTransSwitch = infoService.idUsuarioOrigen;
                /* var versionComisiones*/
                versionComisiones;
                var tipoPago = 2;

                var cont = [];
                var trans = {};
                trans.idTransSwitchToCancel = generateIdTransaction(infoService.idUsuarioOrigen);
                trans.idTransSwitch = generateIdTransaction(infoService.idUsuarioOrigen);
                trans.tipoPago = 2;


                cont.push(trans);
                //PluginsVM.transaccionTDC(function(data){console.log(data)},cont);
                var elem = document.getElementById("barTDC");
                document.getElementById("progressTDC").style.display = '';
                //console.log("el puchhss",cont);
                var stopProgress = false;
                PluginsVM.bandaMagnetica(function (success) {
                    document.getElementById("progressTDC").style.display = 'none';
                    $('#mensajesTDCProcess').text("Procesando los datos");
                    var tdcData = success;
                    doTDCOperation(tdcData, amount);
                    $('#mensajesTDCProcess').text("Realizando Operación");


                    sale = null;
                    total = null;
                    com = null;
                    subTotal = null;
                }, []);

                var width = 1;
                var id = setInterval(frame, 100);

                function frame() {
                    if (width >= 100) {
                        clearInterval(id);
                        // alert("Reintentar");
                    } else {
                        if (stopProgress) {
                            //  alert();
                        } else {
                            width++;
                            elem.style.width = width + '%';
                        }

                    }
                }

            }, 200);
        }




        $rootScope.$on("CallFormasPagoClose", function () {
            $scope.modalFormasPagoClose();
        });

        $scope.modalGranel = function () {
            //$("#mp-pusher").removeAttr( 'style' );

            $rootScope.blockBackkeyDown = true;
            $rootScope.blockBackkeyDownAccion = 3;
            $("#modal-granel").modal("show").on('hidden.bs.modal', function () {
                $scope.valor_medida = 0;
                $rootScope.blockBackkeyDown = false;
            });
        }

        $scope.modalGranelClose = function () {
            $scope.productWithGranel = null;
            $("#modal-granel").modal("hide");
            //$("#mp-pusher").removeAttr( 'style' );

        }
        $rootScope.$on("CallModalGranelClose", function () {
            $scope.modalGranelClose();
        });


        $scope.modalPagoServicio = function () {
            $rootScope.psFlag = 1;
            $rootScope.blockBackkeyDown = true;
            $rootScope.blockBackkeyDownAccion = 8;
            var options = {
                show: true,
                backdrop: true
            };
            $("#modal-pagoServicio").modal(options).on('hidden.bs.modal', function () {
                // $(".opacity_page").click();
                $rootScope.blockBackkeyDown = false;
            });
        }

        $('#modal-pagoServicio').on('hidden.bs.modal', function () {
            $rootScope.psFlag = 0;
            $('.lable_referenciaService').val("");
            console.log('continuePaymentServiceofSales lenght ' + $("#continuePaymentServiceofSales").length);
            if ($("#continuePaymentServiceofSales").length > 0) {
                $scope.cancelarComprobanteServicios();
                $scope.continuePaymentServiceofSales();

                try {
                    $event.stopPropagation();
                    $event.preventDefault();
                } catch (error) {
                    console.log("Error", error);
                }
            }

        });
        $scope.modalPagoServicioClose = function () {

            $("#modal-pagoServicio").modal("hide");

            $scope.prodPaymentService = {};
            $rootScope.htmlCodeService = "";
            if (!$scope.$$phase) $scope.$apply();
        }
        $rootScope.$on("CallmodalPagoServicioClose", function () {
            $scope.modalPagoServicioClose();
        });


        $scope.modalTarjetas = function () {
            //$("#mp-pusher").removeAttr( 'style' );

            $('#modal-tarjetas').modal('show');
        }

        $scope.modalTarjetasClose = function () {
            $('#modal-tarjetas').modal('hide');
            //$("#mp-pusher").removeAttr( 'style' );

        }

        //Variables tarjetas Electronicas
        $scope.img_modal = "";
        $scope.img_price = "";
        $scope.img_comision = "";
        $scope.typeTE = "";
        $scope.addToSaleTarjetaE = function (obj) {
            var value = {
                // _id: "TE_"+obj.SKU,
                id: "999" + obj.id + "3" + obj.SKU,
                precioVenta: parseFloat(obj.Costo), // + parseFloat(obj.Comision)
                precioCompra: parseFloat(obj.Costo), //+parseFloat(obj.Comision))
                nombre: obj.Descripcion, //+parseFloat(obj.Comision)
                codigoBarras: "999" + obj.id + "3" /*3 Es de Tarjetas Electronicas*/ + ("000" + parseInt(obj.Costo)).slice(-4), //+parseFloat(obj.Comision))
                numProdExistencia: 1,
                profit: 0,
                isAgranel: false,
                electronicCards: obj,
                path: "",
                retos: "0",
                idReto: "",
                electronicCardsSale: true,
                statusElectronicCards: "pending"
            };
            $rootScope.carrierRetos.forEach(function (carrierReto) {
                if (obj.Descripcion.indexOf(carrierReto.carrier) > -1) {
                    value.retos = "1";
                    value.idReto = carrierReto.idReto;
                }
            });

            $scope.closePopTAButton();
            $scope.agregarProductoVenta(value, undefined, true);
        };

        $scope.ProductTE = null;
        $scope.modalTarjetaE = function (prod) {
            //console.log("prodTarjetaElectronica",prod);
            $scope.ProductTE = prod;
            obj = prod.electronicCards;

            $scope.img_modal = obj.SKU;
            $scope.img_price = obj.Costo;
            $scope.img_comision = obj.Comision;
            $scope.typeTE = obj.Type;
            $rootScope.blockBackkeyDown = true;
            $rootScope.blockBackkeyDownAccion = 9;
            var options = {
                show: true,
                backdrop: true
            };
            $("#modal-tarjetasElectronicas").modal(options).on('hidden.bs.modal', function () {
                $rootScope.blockBackkeyDown = false;
                $scope.resetTE();
            });
            if (!$scope.$$phase) $scope.$apply();
        };

        $rootScope.$on("CallmodalTarjeta", function () {
            $('#modal-tarjeta').modal('hide');
        });

        $scope.resetTE = function () {
            $scope.model_terjetaE = {};
            if (!$scope.$$phase) $scope.$apply();
            $("#modal-tarjetasElectronicas").modal("hide");
        };


        $scope.modalFiado = function () {
            $scope.limpiarFiados();
            $scope.procesoQpay = false;
            if (!$rootScope.$$phase) $rootScope.$apply();
            $('#modal-fiado').modal('show');
            $('#modal-fiado').on("shown.bs.modal", function () {
                //Carga de calendario
                $('.datepicker').datepicker({
                    autoclose: true,
                    disableTouchKeyboard: true,
                    language: "es",
                    format: 'dd/mm/yyyy',
                    setDate: $scope.fechaPromesaSeleccionada
                });
                $("#fechaPromesa").val($scope.fechaPromesaSeleccionada);
            })
        }

        $scope.titleModalTA = "Venta de Tiempo Aire";
        $scope.modalTA = function (prod) {
            //$("#mp-pusher").removeAttr( 'style' );

            if (prod.event)
                $scope.titleModalTA = "Venta de " + prod.event + " Telcel";
            else
                $scope.titleModalTA = "Venta de Tiempo Aire";

            $scope.cantidadta = prod.precioVenta;
            $scope.compania = prod.carrier;
            $scope.ProductTA = prod;
            if (!$scope.$$phase) $scope.$apply(); // try{$scope.$apply();}catch(err){}
            $(".saldoMacario").addClass("hide");
            $(".loadSaldoMacario").html("Cargando...").removeClass("hide");
            $rootScope.blockBackkeyDownAccion = -1;
            $rootScope.blockBackkeyDown = true;
            var options = {
                "backdrop": "static"
            }

            var dataModal = {
                buttonCloseModal: true,
                blockModal: true,
                idContent: "modalCobroTA",
                activeButtonAcept: true,
                activeButtonCancel: true,
                functionAcept: $scope.continuarTA,
                functionCancel: $scope.cancelTA,
                onEventModal: "shown.bs.modal",
                onFunctionModal: $scope.getSaldos
            };

            $modalVM.html(dataModal);

            setTimeout(function () {
                var index_modal_backdrop = 0;
                $(".modal-backdrop").each(function () {
                    if (index_modal_backdrop == 0) {
                        index_modal_backdrop++;
                    } else {
                        $(this).remove();
                    }
                });
            }, 1500);
        }
        // $('.modal').on('shown',function(){ $(this).find('input').focus();});

        $scope.modalTAClose = function () {
            $modalVM.close(3);
            //$("#mp-pusher").removeAttr( 'style' );

            $(".modal-backdrop").remove();

        }

        $scope.scrollDown = function () {
            setTimeout(function () {
                var elementList = document.getElementById('modal-comprobante');
                if (elementList)
                    elementList.scrollTop = '9999';

                setTimeout(function () {
                    var elementList = document.getElementById('modal-comprobante');
                    if (elementList)
                        elementList.scrollTop = '9999';
                }, 200);

            }, 700);
        }

        $scope.scrollDownModalTA = function () {
            setTimeout(function () {
                var elementList = document.getElementById('modalHTML');
                if (elementList)
                    elementList.scrollTop = '9999';

                setTimeout(function () {
                    var elementList = document.getElementById('modalHTML');
                    if (elementList)
                        elementList.scrollTop = '9999';
                }, 200);

            }, 700);
        }

        $scope.changeBlockBackkeyDown = function (value) {

            $rootScope.blockBackkeyDown = value;
            if (!value) {
                if ($rootScope.blockBackkeyDownAccion != -1) {
                    $rootScope.blockBackkeyDown = false;
                }
            } else
                $rootScope.blockBackkeyDownAccion = 4;
        }
        $rootScope.$on("CallClosePopTA", function () {
            $(".opacity_page").click();
        });
        //Se creo un boton para cerrar el pop de recargas
        $scope.closePopTAButton = function () {
            $scope.showCatalogService = false;
            $modalVM.close(3);
            $rootScope.blockBackkeyDownAccion = 0;
        }

        $scope.errorShow = function (msgError) {
            navigator.vibrate(60);
            $scope.messageShow(msgError);
        };

        $scope.exitoShow = function (msg) {
            $(".text_exito").html(msg);
            $(".div_exitoVenta").slideDown("slow");
            setTimeout(function () {
                $(".div_exitoVenta").slideUp("slow");
            }, 2000);
        };

        /*
        * Se unifica la funcion para llamar las validaciones desde cobro rapido y formas de pago
        * Alex
        * Rediseño del modulo de Ventas
        * 09-11-17
        */
        $scope.selectSales = [];//Se crea variable donde se referenciara la venta a pagar, para no hacer mas comparaciones
        $scope.validateSales = function (typePage) {
            if ($scope.disableByInput) {
                return;
            }
            console.log(".:tiempo de ejecucion:. venta cobroRapido start");
            console.time(".:tiempo de ejecucion:. venta cobroRapido");

            document.activeElement.blur();
            //ejecutar el proceso de cobroRapido solo una vez
            // y Verificamos que no halla modal mostrado.
            if (!$scope.startSale) {// && !$rootScope.blockBackkeyDown
                $scope.startSale = true;
                setTimeout(function () {
                    if ($scope.startSale == true) $scope.startSale = false;
                }, 3000);

                // valida internet si la venta tiene oferta
                if (
                    ($scope.venta == 1 && (!$rootScope.networkStatusConnection && ($scope.ofertas1.totalDicount > 0 || $scope.ofertas1.totalOfferToApply))) ||
                    ($scope.venta == 2 && (!$rootScope.networkStatusConnection && ($scope.ofertas2.totalDicount > 0 || $scope.ofertas2.totalOfferToApply)))
                ) {
                    $('#modal-ofertas-sin-internet').modal('show');
                    return;
                }

                //Limpiar parametros de la impresora
                products = [];
                objVenta = {};

                $scope.selectSales = [];
                //Verificar productos
                $scope.validateProductsOnTicket().then(
                    function (objectParams) {
                        switch (typePage) {
                            case 'cobroRapido':
                                $scope.tipoCierre = 2;
                                $scope.procesoQpay = false;
                                $scope.infoSale.showCambio = true;
                                $scope.createTicket("Cobro Rapido", 0, $scope.infoSale.total);
                                $('#alertModal').modal('hide');
                                break;
                            case 'modalFormasPago':
                                $rootScope.blockBackkeyDown = true;
                                $rootScope.blockBackkeyDownAccion = 2;
                                // if($rootScope.userTokenBP){//Valida configuración de BillPocket
                                $('#modal-formasPago').modal('show').on('hidden.bs.modal', function () {
                                    if ($rootScope.blockBackkeyDownAccion != 5) {
                                        $rootScope.blockBackkeyDown = false;
                                    }
                                });
                                // }else{
                                //     $scope.modalEfectivo();
                                // } 
                                break;
                            case 'cobroEfectivo':
                                $rootScope.blockBackkeyDown = true;
                                $rootScope.blockBackkeyDownAccion = 2;
                                $scope.modalEfectivo();
                                break;
                            case 'cobroLectorExterno':
                                $scope.tipoCierre = 2;
                                $scope.procesoQpay = false;
                                $scope.infoSale.showCambio = true;
                                $scope.createTicket("cobroLectorExterno", 0, $scope.infoSale.total);
                                $('#modal-autoTarjectExtern').modal('hide');
                                break;
                        }
                    },
                    function (objectParams) {
                        console.timeEnd(".:tiempo de ejecucion:. venta cobroRapido con Error");
                        console.log(".:Validaciones:.", objectParams.numError, objectParams.description);
                        switch (objectParams.numError) {
                            case 1:// sin productos
                                $scope.errorShow(" <strong>¡Ups!</strong> Al menos debe agregar un producto");
                                break;
                            case 2:// Productos en cero
                                $scope.errorShow(" <strong>¡Ups!</strong> No puedes vender un producto con precio $0.");
                                break;
                            case 3:// Sin inventario
                                $rootScope.blockBackkeyDown = true;
                                $rootScope.blockBackkeyDownAccion = 1;
                                $scope.editProduct($scope.venta, objectParams.dataRequired.key, objectParams.dataRequired.value);
                                break;
                        }
                    });
            }//fin if
        }

        /*
        * Función para validar codigo de autoización de lectores externos
        */
        $scope.validateFormCodAuthLectorExtern = function (typePage) {
            if ($scope.lectorExterno && $scope.lectorExterno.auth && $scope.lectorExterno.auth != '' && $scope.lectorExterno.auth != null) {
                $scope.validateSales(typePage);
            } else {
                $scope.messageShow("Ingresa un codigo de autorización de tu transacción");
            }
        }

        /*
        * Funcion para agregar validaciones de la libreta de ventas, esta echo con promesas para continuar o interrumpir la venta
        * Alex
        * Rediseño del modulo de Ventas
        * 13-10-17
        */
        $scope.infoSale = {}; //Se crea un objeto general donde guardar banderas de la venta
        $scope.infoSale.showCambio = true; // Variable que permite ocultar o mostrar el cambio en un pago con efectivo
        $scope.infoSale.isService = false; // bnd de la verificacion de Articulos para pagos con tarjetas
        $scope.infoSale.total = 0; // Se guarda el total de la venta
        $scope.validateProductsOnTicket = function () {
            $scope.infoSale = {};
            $scope.infoSale.showCambio = true;
            $scope.infoSale.isService = false;
            $scope.infoSale.total = 0;
            $scope.infoSale.preSalesArray = [];
            var deferred = $q.defer();
            var objectParams = {}; //objectParams.numError=;objectParams.description=;objectParams.dataRequired=;
            switch ($scope.venta) {
                case 1:
                    $scope.selectSales = $scope.venta1
                    $scope.infoSale.total = (isNaN($scope.total1)) ? 0 : parseFloat($scope.total1).toFixed(2);
                    break;
                case 2:
                    $scope.selectSales = $scope.venta2
                    $scope.infoSale.total = (isNaN($scope.total2)) ? 0 : parseFloat($scope.total2).toFixed(2);
                    break;
                case 3:
                    $scope.selectSales = $scope.venta3
                    $scope.infoSale.total = (isNaN($scope.total3)) ? 0 : parseFloat($scope.total3).toFixed(2);
                    break;
            }
            $scope.infoSale.total = parseFloat($scope.infoSale.total);
            $scope.infoSale.preSalesArray = angular.copy($scope.selectSales);

            //Validar que tenga productos la libreta
            if ($scope.selectSales.length == 0) {
                objectParams.numError = 1; objectParams.description = "Validar que existan productos";
                deferred.reject(objectParams);
                return deferred.promise;
            }

            $scope.infoSale.conditionQueryProcesoInterno = "inv.id in("; //Variable para las condiciones de el query usado en ProcesoInternoVenta
            $scope.infoSale.arrayDataIdsQueryProcesoInterno = []; //Variable para los ids del query usado en ProcesoInternoVenta
            $scope.infoSale.mapObj = new Map(); //TODO: Mapa de ids de productos, ayudara a quitar los productos repetidos por ofertas y paquetes
            // var idsRepetidos = []; //Ayudara a quitar los productos repetidos por ofertas y paquetes

            for (var i = 0; i < $scope.selectSales.length; i++) {
                var value = $scope.selectSales[i];
                var key = i;

                //Validar precios en cero
                if (value.precioVenta == "" || value.precioVenta <= 0) {
                    objectParams.numError = 2; objectParams.description = "Validar precios en Cero";
                    deferred.reject(objectParams);
                    return deferred.promise;
                    break;
                }

                //Validar inventario en cero si así se requiere
                if ((($scope.salesConfig.validarExistenciaInventario && ((value.totalExistencia == 0 || value.totalExistencia == "0") || (value.totalExistencia < value.numProdExistencia || value.totalExistencia < value.cantidadProd)))) && !$scope.noShowEdit) {
                    var dataRequired = {};
                    dataRequired.key = key;
                    dataRequired.value = value;
                    objectParams.numError = 3; objectParams.description = "Validar inventario"; objectParams.dataRequired = dataRequired;
                    deferred.reject(objectParams);
                    return deferred.promise;
                    break;
                }

                //Valida si es TA
                if (value.carrierSale) {
                    $scope.infoSale.showCambio = false;
                    $scope.infoSale.serviceTA = true;
                    $scope.infoSale.isService = true;
                }

                //Valida si es TE
                if (value.electronicCardsSale) {
                    $scope.infoSale.isService = true;
                    $scope.infoSale.serviceTE = true;
                }

                //Valida si es PS
                if (value.paymentServiceSale) {
                    $scope.infoSale.isService = true;
                    $scope.infoSale.servicePS = true;
                }

                //concatenar ids para el query de proceso interno venta
                $scope.infoSale.conditionQueryProcesoInterno += "?,";
                if (value.statusMultiproduct)
                    $scope.infoSale.arrayDataIdsQueryProcesoInterno.push(String(value.valuesOld.id));
                else
                    $scope.infoSale.arrayDataIdsQueryProcesoInterno.push(String(value.id));

                //Quitar los paquetes en el array de Pre vista de la Venta
                if ($scope.infoSale.preSalesArray[i].statusMultiproduct) {
                    $scope.infoSale.preSalesArray[i].id = $scope.infoSale.preSalesArray[i].valuesOld.id;
                    $scope.infoSale.preSalesArray[i].nombre = $scope.infoSale.preSalesArray[i].valuesOld.nombre;
                    $scope.infoSale.preSalesArray[i].precioVenta = parseFloat($scope.infoSale.preSalesArray[i].valuesOld.precioUnitario).toFixed(2);
                    $scope.infoSale.preSalesArray[i].numProdExistencia = ($scope.infoSale.preSalesArray[i].numProdExistencia * $scope.infoSale.preSalesArray[i].valuesOld.cantidadPaquete);
                }

                //Quitar los productos duplicados por paquetes y sumar su numProdExistencia
                if ($scope.infoSale.mapObj.has($scope.infoSale.preSalesArray[i].id)) {
                    // idsRepetidos.push(i);
                    if (value.isAgranel) {
                        var sumarExistencia = $scope.infoSale.mapObj.get($scope.infoSale.preSalesArray[i].id);
                        sumarExistencia = sumarExistencia + value.stockDescount;
                        $scope.infoSale.mapObj.set($scope.infoSale.preSalesArray[i].id, sumarExistencia);
                    } else {
                        var sumarExistencia = $scope.infoSale.mapObj.get($scope.infoSale.preSalesArray[i].id);
                        sumarExistencia = sumarExistencia + $scope.infoSale.preSalesArray[i].numProdExistencia;
                        $scope.infoSale.mapObj.set($scope.infoSale.preSalesArray[i].id, sumarExistencia);
                    }
                } else {
                    if (value.isAgranel) {
                        $scope.infoSale.mapObj.set($scope.infoSale.preSalesArray[i].id, value.stockDescount);
                    } else {
                        $scope.infoSale.mapObj.set($scope.infoSale.preSalesArray[i].id, $scope.infoSale.preSalesArray[i].numProdExistencia);
                    }
                }
            }//Fin for

            //Quitar la ultima coma del string del query de ProcesoInternoVenta
            if (String($scope.infoSale.conditionQueryProcesoInterno).length > 1)
                $scope.infoSale.conditionQueryProcesoInterno = String($scope.infoSale.conditionQueryProcesoInterno).substring(0, String($scope.infoSale.conditionQueryProcesoInterno).length - 1) + ")";//Se quita la ultima coma

            // Eliminar los productos duplicados del array preVenta
            // for (var i = idsRepetidos.length - 1; i >= 0; i--) {
            // 	$scope.infoSale.preSalesArray.splice(idsRepetidos[i], 1);
            // }

            // deferred.reject(2,"Validar inventario");
            deferred.resolve(objectParams);
            return deferred.promise;
        }

        /*
        * Funcion para validacion de los totales, en pagos de efectivos
        * Alex
        * Rediseño del modulo de Ventas
        * 9-11-17
        */

        $scope.validaTotalesVenta = function () {
            $scope.tipoCierre = 1;
            $scope.procesoQpay = false;
            if (!$rootScope.$$phase) $rootScope.$apply();
            if (($scope.venta == 1 && $scope.total1 > 0 && $scope.total1 <= $scope.efectivoCantidad) ||
                ($scope.venta == 2 && $scope.total2 > 0 && $scope.total2 <= $scope.efectivoCantidad) ||
                ($scope.venta == 3 && $scope.total3 > 0 && $scope.total3 <= $scope.efectivoCantidad)) {
                $scope.modalEfectivoClose();
                $rootScope.blockBackkeyDown = false;
                $scope.createTicket("Efectivo", $scope.efectivoCambio, $scope.efectivoCantidad);
            } else {
                var shake = new Shake(300);
                if ($scope.infoSale.showCambio == false)
                    shake.doShake("cantidadIngresada");
                else
                    shake.doShake("tcambio" + $scope.venta);
            }
        }

        /*
        * Funcion para iniciar el cobro con tarjeta del menu formas de pago, valida la bandera para saber si tiene servicios
        * Alex
        * Rediseño del modulo de Ventas
        * 9-11-17
        */

        $scope.pagoConTarjetaDeCredito = function (isQpay, isBullpocket) {
            $("#modal-qpayConfirm").modal("hide");
            if (!$scope.infoSale.isService) {
                $scope.pagoConTarjetaAceptado(isQpay, isBullpocket);
            } else {
                $scope.errorCallback('<strong> Algún articulo no se puede pagar con tarjeta de crédito </strong>');
            }
        };

        /*
        * Funcion para asignar un ticket a la venta, si aun no lo tiene por ser un servicio. antes era generarVenta
        * Alex
        * Rediseño del modulo de Ventas
        * 12-11-17
        */

        $scope.idTicketBySale = []; //Variable para guardar el ticket de la venta
        $scope.createTicket = function (tipoPago, cambio, pago) {
            $scope.infoSale.tipoPago = tipoPago;
            $scope.infoSale.cambio = cambio;
            $scope.infoSale.pago = pago;

            //S E   C R E A   E V E N T O   F A C E B O O K   I N G R E S O   T A R J E T A
            if (configAnalytics.facebook && tipoPago === "2" && pago > 0) {//Pago con tarjeta
                var comisionVM = 0.0;
                if (pago <= 37) {//Comision Cliente fija $1
                    var comisionTendero = 0.5;
                    var comisionCliente = 1.0;
                    var costoProcesador = (pago + 1) * 0.02225;
                    var comisionDisponible = comisionTendero + comisionCliente - costoProcesador;
                    comisionVM = comisionDisponible * 0.5;
                } else {//Comision Cliente de 3%
                    var comisionTendero = pago * 0.02;
                    var comisionCliente = pago * 0.03;
                    var costoProcesador = pago * 0.02225;
                    var comisionDisponible = comisionTendero + comisionCliente - costoProcesador;
                    comisionVM = comisionDisponible * 0.5;
                }
                if (comisionVM > 0) {//Se reporta el ingreso

                }
            }//***********************************************************************

            var date = new Date();
            if (!$scope.idTicketBySale[$scope.venta]) {
                $scope.idTicketBySale[$scope.venta] = date.getTime();
            } else {
                if (!$scope.infoSale.isService)
                    $scope.idTicketBySale[$scope.venta] = date.getTime();
            }
            $scope.ProcesoRecargaVenta();
        }

        /*
        * Funcion para empezar a generar las recargas de T.A. No recorre el arreglo si no tiene un TA
        * Alex
        * Rediseño del modulo de Ventas
        * 12-11-17
        */

        $scope.ProcesoRecargaVenta = function () {
            var bndContinuar = true;
            if ($scope.infoSale.serviceTA) {
                for (var i = $scope.selectSales.length - 1; i >= 0; i--) {
                    if ($scope.selectSales[i].carrierSale && ($scope.selectSales[i].statusCarrier == "pending" && !($scope.selectSales[i].stockProcessing >= $scope.selectSales[i].numProdExistencia))) {
                        bndContinuar = false;
                        setTimeout(function () {
                            $scope.modalTA($scope.selectSales[i]);
                        }, 500);
                        break;
                    }
                }
            }
            if (bndContinuar)
                $scope.ProcesoTarjetasEVenta();
        }

        /*
        * Funcion para empezar a generar el servicio de Tarjetar Electronicas. No recorre el arreglo si no tiene un TE
        * Alex
        * Rediseño del modulo de Ventas
        * 12-11-17
        */

        $scope.ProcesoTarjetasEVenta = function () {
            var bndContinuar = true;
            if ($scope.infoSale.serviceTE) {
                for (var i = $scope.selectSales.length - 1; i >= 0; i--) {
                    if ($scope.selectSales[i].electronicCardsSale && ($scope.selectSales[i].statusElectronicCards == "pending" && !($scope.selectSales[i].stockProcessing >= $scope.selectSales[i].numProdExistencia))) {
                        bndContinuar = false;
                        setTimeout(function () {
                            $scope.modalTarjetaE($scope.selectSales[i]);
                        }, 500);
                        break;
                    }
                }
            }
            if (bndContinuar)
                $scope.ProcesoPagoServicioVenta();
        }

        /*
        * Funcion para empezar a generar los pagod de servicios. No recorre el arreglo si no tiene un PS
        * Alex
        * Rediseño del modulo de Ventas
        * 12-11-17
        */

        $scope.ProcesoPagoServicioVenta = function () {

            console.log("In ProcesoPagoServicioVenta " + $scope.selectSales.length);
            var bndContinuar = true;
            if ($scope.infoSale.servicePS) {
                for (var i = $scope.selectSales.length - 1; i >= 0; i--) {
                    if ($scope.selectSales[i].paymentServiceSale && ($scope.selectSales[i].statusPaymentService == "pending")) {
                        bndContinuar = false;
                        setTimeout(function () {
                            //								$scope.generateCosumoService($scope.selectSales[i]);
                            $rootScope.selectPS = $scope.selectSales[i].paymentService;
                            $scope.generatePaymentPS($scope.selectSales[i]);
                            $scope.donePS = true;
                        }, 500);
                        break;
                    }
                }
            }
            if (bndContinuar) {
                $scope.ProcesoInternoVenta();
            }
        }

        /*
        * Funcion para preparar los productos como se van a insertar a tb_salidas_detalle_ventas_vm
        * Alex
        * Rediseño del modulo de Ventas
        * 12-11-17
        */

        $scope.ProcesoInternoVenta = function () {
            // Agregar los productos con ofertas desde la respuesta del plugin
            if (($scope.productoOfertas1 && $scope.productoOfertas1.length > 0) || ($scope.productoOfertas2 && $scope.productoOfertas2.length > 0)) {
                var listNewArrayOffer = [];
                if ($scope.venta == 1) {
                    listNewArrayOffer = $scope.productoOfertas1;
                } else if ($scope.venta == 2) {
                    listNewArrayOffer = $scope.productoOfertas2;
                } else {
                    listNewArrayOffer = $scope.productoOfertas3;
                }
                //Mover los productos con oferta de la libreta
                var respIndexOf = $scope.arrayObjectIndexOf($scope.infoSale.preSalesArray, "hasOffer", true);

                if (respIndexOf.length > 0) {
                    for (var i = respIndexOf.length - 1; i >= 0; i--) {
                        $scope.infoSale.preSalesArray.splice(respIndexOf[i], 1);
                    }
                }
                //Agregar los productos con oferta a la Libreta
                for (var j = 0; j < listNewArrayOffer.length; j++) {
                    $scope.infoSale.preSalesArray.push(listNewArrayOffer[j]);
                }
            }

            //funcion Succes del query que trae todos los productos de la BDs
            var functionSuccess = function (tx, rs) {
                // variables para el ticket
                var cost = 0;
                var ganancia = 0;
                var objectsProducts = [];
                var bndContinuar = true;

                //variables de objetos de Productos
                var piecesxProduct = 0;
                var totalProfitxProduct = 0;
                var totalxProduct = 0;
                var subtotalxProduct = 0;
                var bulkOutIdPasarxProducto = 0;
                var bulkTotalxProducto = 0;
                var totalBuyPricexProducto = 0;

                var objectsStocks = [];

                for (var h = $scope.infoSale.preSalesArray.length - 1; h >= 0; h--) {
                    var saleA = $scope.infoSale.preSalesArray[h];
                    var respIndexOf = $scope.arrayObjectIndexOf(rs.rows, "id", saleA.id, true);
                    if ((Array.isArray(respIndexOf) && respIndexOf.length > 0) || (!Array.isArray(respIndexOf) && respIndexOf >= 0)) {
                        var inventarioDoc = rs.rows.item(respIndexOf);
                        var stockBeforeSale = inventarioDoc.numProdExistencia;
                        var stockByProduct = saleA.numProdExistencia;
                        // if ($scope.infoSale.mapObj.has(inventarioDoc.id)) {
                        // stockByProduct = $scope.infoSale.mapObj.get(inventarioDoc.id);
                        // }

                        if (saleA.isAgranel) {
                            // if (!$scope.infoSale.mapObj.has(inventarioDoc.id)) {
                            stockByProduct = saleA.stockDescount;
                            // }
                            cost += saleA.precioCompra;
                            totalBuyPricexProducto = inventarioDoc.precioCompra;
                            ganancia += saleA.profit; //VALIDAR
                            piecesxProduct = parseFloat(stockByProduct);
                            totalProfitxProduct = saleA.profit;
                            totalxProduct = parseFloat(saleA.precioVenta);
                            subtotalxProduct = parseFloat(saleA.precioVenta);
                            bulkOutIdPasarxProducto = saleA.rId;
                            bulkTotalxProducto = totalProfitxProduct;
                        } else if (saleA.productQuickSale) {
                            cost += saleA.precioCompra;
                            totalBuyPricexProducto = saleA.precioCompra;
                            ganancia += saleA.profit; //VALIDAR
                            piecesxProduct = parseFloat(stockByProduct);
                            totalProfitxProduct = saleA.profit;
                            totalxProduct = parseFloat(saleA.precioVenta);
                            subtotalxProduct = parseFloat(saleA.precioVenta);
                            bulkOutIdPasarxProducto = 0;
                            bulkTotalxProducto = 0;
                            inventarioDoc.precioVenta = saleA.precioVenta;
                        } else {
                            if (!inventarioDoc.profit) {
                                inventarioDoc.profit = parseFloat((saleA.statusMultiproduct ? saleA.precioVenta : inventarioDoc.precioVenta)) - parseFloat(inventarioDoc.precioCompra);
                            }
                            totalBuyPricexProducto = inventarioDoc.precioCompra;
                            cost += inventarioDoc.precioCompra * stockByProduct;
                            ganancia += inventarioDoc.profit * stockByProduct;
                            piecesxProduct = parseFloat(stockByProduct);
                            totalProfitxProduct = parseFloat(inventarioDoc.profit * stockByProduct);
                            totalxProduct = parseFloat(((saleA.productoAsociado == null ?
                                saleA.statusMultiproduct ? saleA.precioVenta : inventarioDoc.precioVenta :
                                saleA.precioVenta)) * stockByProduct);
                            subtotalxProduct = parseFloat(((saleA.productoAsociado == null ?
                                saleA.statusMultiproduct ? saleA.precioVenta : inventarioDoc.precioVenta :
                                saleA.precioVenta)) * stockByProduct);
                            bulkOutIdPasarxProducto = 0;
                            bulkTotalxProducto = 0;
                        }

                        var stockByProductAux = stockByProduct;
                        if ($scope.infoSale.mapObj.has(inventarioDoc.id)) {
                            stockByProductAux = $scope.infoSale.mapObj.get(inventarioDoc.id);
                        }

                        var numberInventaryProd = inventarioDoc.numProdExistencia - stockByProductAux;
                        var val = {
                            id: saleA.id,
                            numProdExistencia: (numberInventaryProd > 0) ? numberInventaryProd : 0
                        };
                        objectsStocks.push(val);
                        var objectProduct = $scope.proccessObjectDetalleSalida(
                            inventarioDoc.id,
                            ((bulkTotalxProducto) ? bulkTotalxProducto : 0),
                            ((saleA.productoAsociado == null ? saleA.statusMultiproduct ? saleA.precioVenta : inventarioDoc.precioVenta : saleA.precioVenta)),
                            ((totalBuyPricexProducto) ? totalBuyPricexProducto : 0),
                            ((saleA.descuento && !isNaN(parseFloat(saleA.descuento))) ? (parseFloat(totalProfitxProduct) - parseFloat(saleA.descuento)) / stockByProduct : parseFloat(totalProfitxProduct)),
                            ((saleA.descuento) ? saleA.descuento : 0),
                            ((subtotalxProduct) ? subtotalxProduct : 0),
                            ((saleA.descuento && !isNaN(saleA.descuento)) ? parseFloat(totalxProduct) - parseFloat(saleA.descuento) : parseFloat(totalxProduct)),
                            ((bulkOutIdPasarxProducto) ? bulkOutIdPasarxProducto : 0),
                            ((numberInventaryProd > 0) ? numberInventaryProd : 0),
                            ((inventarioDoc.rotacion) ? inventarioDoc.rotacion : 0),
                            0,
                            ((saleA.productoAsociado == null) ? 0 : saleA.productoAsociado.idOferta),
                            ((saleA.productoAsociado == null) ? 0 : saleA.productoAsociado.odp),
                            ((saleA.numOffer) ? saleA.numOffer : 0),
                            (saleA.numOffer * saleA.descuento),
                            ((saleA.numOffer) ? saleA.numOffer : 0),
                            0,
                            (String(inventarioDoc.favorito) == "true"),
                            ((saleA.valuesOld && saleA.valuesOld.idPaquete) ? saleA.valuesOld.idPaquete : '0'),
                            inventarioDoc.codigoBarras,
                            inventarioDoc.nombre, // product (Agregar a APP D00)
                            ((piecesxProduct) ? piecesxProduct : 0),
                            inventarioDoc.descripcion,
                            inventarioDoc.nombreSubcategoria,
                            inventarioDoc.nombreFabricante,
                            null,
                            saleA.isAgranel,
                            saleA.descriptionGranel,
                            saleA.numProdExistencia,
                            val.numProdExistencia,
                            stockBeforeSale
                        );

                        objectsProducts.push(objectProduct);

                    } else {
                        //Agregar Servicios al ticket
                        if (($scope.infoSale.preSalesArray[h].carrier && $scope.infoSale.preSalesArray[h].carrier != "") || ($scope.infoSale.preSalesArray[h].paymentService && $scope.infoSale.preSalesArray[h].paymentService != "") || ($scope.infoSale.preSalesArray[h].electronicCards && $scope.infoSale.preSalesArray[h].electronicCards != "")) {
                            cost += parseFloat($scope.infoSale.preSalesArray[h].precioVenta * $scope.infoSale.preSalesArray[h].numProdExistencia);

                            var objectProduct = $scope.proccessObjectDetalleSalida(
                                $scope.infoSale.preSalesArray[h].id,
                                0, //cantidad de producto a granel vendido (ejemplo 2 pieces de medio kilo = bulltotal de 1 kilo)
                                $scope.infoSale.preSalesArray[h].precioVenta, // price
                                parseFloat($scope.infoSale.preSalesArray[h].precioCompra),
                                0,
                                $scope.infoSale.preSalesArray[h].descuento,
                                parseFloat($scope.infoSale.preSalesArray[h].precioVenta * $scope.infoSale.preSalesArray[h].numProdExistencia),
                                parseFloat($scope.infoSale.preSalesArray[h].precioVenta * $scope.infoSale.preSalesArray[h].numProdExistencia),
                                0,
                                0,
                                0,
                                0,
                                0,
                                0,
                                0,
                                0,
                                0,
                                0,
                                false,
                                (($scope.infoSale.preSalesArray[h].valuesOld && $scope.infoSale.preSalesArray[h].valuesOld.idPaquete) ? $scope.infoSale.preSalesArray[h].valuesOld.idPaquete : '0'),
                                $scope.infoSale.preSalesArray[h].codigoBarras,
                                $scope.infoSale.preSalesArray[h].nombre, // product (Agregar a APP D00)
                                $scope.infoSale.preSalesArray[h].numProdExistencia,
                                $scope.infoSale.preSalesArray[h].nombre,
                                "-1",
                                "-1",
                                (($scope.infoSale.preSalesArray[h].carrier && $scope.infoSale.preSalesArray[h].carrier != "") ? "-1" : (($scope.infoSale.preSalesArray[h].paymentService && $scope.infoSale.preSalesArray[h].paymentService != "") ? "-2" : (($scope.infoSale.preSalesArray[h].electronicCards && $scope.infoSale.preSalesArray[h].electronicCards != "") ? "-3" : ""))),
                                null,
                                null,
                                null,
                                null,
                                null
                            );
                            objectsProducts.push(objectProduct);
                        } else {
                            alert("Producto '" + saleA.nombre + "' no encontrado en el inventario, se removera de la venta!");
                            $scope.eliminarProductoVenta(i);
                            $scope.modalEfectivoClose();
                            bndContinuar = false;
                            break;
                        }
                    }

                } //END FOR DEL QUERY



                if (bndContinuar) {
                    //DescontarInventario
                    for (var key in objectsStocks) {
                        if (!objectsStocks.hasOwnProperty(key)) continue;
                        $scope.refreshListSales(objectsStocks[key]);
                        // update
                        updateValue = {
                            numProdExistencia: objectsStocks[key]["numProdExistencia"],
                            productoEnCero: (objectsStocks[key]["numProdExistencia"] == 0 ? true : null)
                        };

                        var arrayCondition = ["id = ?"];
                        var arrayDataCondition = [String(objectsStocks[key]["id"])];
                        // $scope.sendTPVInventory();

                        dbSql.updateRows("tb_inventario", updateValue, arrayCondition, arrayDataCondition, function () {
                            //console.log('Inventario actualizado');
                        });
                    }

                    //Genrerar Venta
                    $scope.segundoProcesoInternoVenta($scope.infoSale.tipoPago, $scope.infoSale.cambio, $scope.infoSale.pago, ganancia, bndContinuar, $scope.infoSale.preSalesArray.length, cost, objectsProducts, $scope.infoSale.total);
                }
            };
            dbSql.makeInDB("SELECT inv.*, sub.nombre as nombreSubcategoria, fab.nombre as nombreFabricante FROM tb_inventario as inv LEFT JOIN  tb_subcategoria as sub ON inv.idSubcategoria = sub.id LEFT JOIN tb_fabricante as fab ON inv.idFabricante = fab.id  WHERE " + $scope.infoSale.conditionQueryProcesoInterno, $scope.infoSale.arrayDataIdsQueryProcesoInterno, functionSuccess, function (err) {
                Plugin_Alert.showAlert("¡Ups!", "Error en la Base de Datos", "false");
            });
        }

        /*
        * Funcion para formatear objetos de tb_salidas_detalle_ventas_vm
        * Alex
        * Rediseño del modulo de Ventas
        * 12-11-17
        */

        $scope.proccessObjectDetalleSalida = function (idProd, cantidad = 0, PrecioVenta, PrecioCompra,
            gananciaNeta = 0, descuento, subtotal, total, idSalidaGranel = 0, productoExistencia = 0,
            rotacion = 0, totalComisionTarjeta = 0, idOferta = 0, idOdp = 0, numOfertas = 0,
            reembolsoTotal = 0, numeroReembolso = 0, fraudeId = 0, isFavorito = false,
            idPaquete = 0, codigoBarras, nombre, piezas, descripcion, nombreSubcategoria = "-1",
            nombreFabricante = "-1", typeTransaccion = "", isAgranel, descriptionGranel, compradoGranel, numProdExistencia, stockBeforeSale) {
            var objectProduct = {
                idProd: idProd,
                cantidad: cantidad, //cantidad de producto a granel vendido (ejemplo 2 pieces de medio kilo = bulltotal de 1 kilo)
                PrecioVenta: parseFloat(PrecioVenta), // price
                PrecioCompra: parseFloat(PrecioCompra), //inventarioDoc.buyPrice
                gananciaNeta: parseFloat(gananciaNeta),
                descuento: parseFloat(descuento),
                subtotal: parseFloat(subtotal),
                total: parseFloat(total),
                idSalidaGranel: 0,
                productoExistencia: productoExistencia,
                rotacion: rotacion,
                totalComisionTarjeta: totalComisionTarjeta, // Verificar para que se usa, enviar solo cuando aplique
                idOferta: idOferta,
                idOdp: idOdp,
                numOfertas: numOfertas,
                reembolsoTotal: reembolsoTotal,
                numeroReembolso: numeroReembolso,
                fraudeId: fraudeId,
                isFavorito: isFavorito,
                idPaquete: idPaquete,
                codigoBarras: codigoBarras,
                nombre: nombre, // product (Agregar a APP D00)
                piezas: piezas,
                descripcion: descripcion,
                nombreSubcategoria: nombreSubcategoria,
                nombreFabricante: nombreFabricante,
                typeTransaccion: typeTransaccion,
                isAgranel: isAgranel,
                descriptionGranel: descriptionGranel,
                compradoGranel: compradoGranel,
                numProdExistencia: numProdExistencia,
                ventaCero: (stockBeforeSale != null && stockBeforeSale > 0) ? 0 : 1
            };
            return objectProduct;
        }


        $scope.processCode = function (data, omiteNew, setValuesQuickSale) {
            //console.log("processCode");
            // var inventarioProd = "ProductInventory_"+idTienda+"_"+data.trim();
            var arrayColumns = ["*"];
            var condition = "codigoBarras = ?";

            var arrayData = [String(data.trim())];

            var codigoBarrasValidacion = data.trim();

            if ($.isNumeric(codigoBarrasValidacion)) {
                //$scope.getCategories(true);
                $scope.getUnits();

                var functionSuccess = function (tx, rs) {
                    //console.log("functionSuccess");
                    if (rs.rows.length > 0) {
                        //console.log("lo encontro");
                        //console.log("producto to scan name", rs.rows.item(0).nombre);
                        //   if (!$rootScope.isTPV && !$rootScope.isGhia && !$rootScope.isiOS) {
                        //       picker.updateShowSale(rs.rows.item(0).nombre);
                        //   }

                        $scope.agregarProductoVenta($rootScope.setObjectProductInventory(rs.rows.item(0)), undefined, true);
                        $rootScope.buscar();
                    } else {
                        if (dbSql != null) {
                            //console.log("No lo encontro, buscara en BD2");
                            // alert("Buscando Base de datos alterna");
                            //$("#mp-pusher").removeAttr( 'style' );

                            //Buscar producto en Base Precargada
                            var arrayColumnsIntern = ["*"];
                            var conditionIntern = "codigoBarras = ?";
                            var arrayDataIntern = [data.trim()];

                            var functionSuccessIntern = function (tx2, rs2) {
                                if (rs2.rows.length > 0) {
                                    $scope.selectedObjectAction(rs2.rows.item(0), true);
                                } else if (!omiteNew) {
                                    if ($rootScope.networkStatusConnection) { //Tiene conexión a internet??
                                        var failFunction = function (msg) {
                                            $scope.errorShow(msg);
                                            $scope.prodNuevo.SKU = data.trim();
                                            if (!$scope.$$phase) $scope.$apply();
                                            $scope.modalNuevoProducto();
                                        };
                                        $scope.searchProductWithService(data.trim(), null, failFunction, $scope.agregarProductoAlInventario);
                                    } else { //Fin if sin inte
                                        $scope.prodNuevo.SKU = data.trim();
                                        if (!$scope.$$phase) $scope.$apply();
                                        $scope.modalNuevoProducto();
                                    }
                                } else if (omiteNew) {
                                    var productoNuevo = {
                                        "id": data.trim(),
                                        "nombre": data.trim(),
                                        "descripcion": "",
                                        "idUnidadDeMedida": 10000,
                                        "cantidad": 0, //????
                                        "idSubcategoria": 100000,
                                        "idFabricante": "77",
                                        "pathSmallBitmap": "productos/" + data.trim() + ".png", //newProduct.smallImagePath.replace("mnt/sdcard/VM/", "")
                                        "codigoBarras": data.trim(),
                                        "precioCompra": 0,
                                        "precioVenta": 0,
                                        "isMultiprod": false,
                                        "isAgranel": "false",
                                        "forzarPrecio": false,
                                        "idDistribuidorExterno": 0,
                                        "idDistribuidorVM": "",
                                        "existenciaMinima": 0,
                                        "existenciaOptima": 0,
                                        "numProdExistencia": 0, //Se cambio por el alta de un nuevo producto, no enviava el inventario
                                        "rotacion": 0,
                                        "favorito": false
                                    };
                                    $scope.agregarProductoAlInventario(productoNuevo);
                                }
                            };

                            var functionErrorIntern = function (tx, err) {
                                // alert("No se encontraron registros");
                                //$("#mp-pusher").removeAttr( 'style' );
                                $scope.modalEditProducto();
                            };
                            dbSql.makeInDB("SELECT pro.*, plug.precioVenta as precioVentaSugerido, plug.precioCompra as precioCompraSugerido FROM tb_productos pro LEFT join (SELECT * FROM tb_plug_and_sell GROUP BY idProd) plug on (pro.id = plug.idProd) WHERE pro.codigoBarras = ? ", arrayDataIntern, functionSuccessIntern, functionErrorIntern);
                            // dbSql.selectRows("tb_productos", arrayColumnsIntern, conditionIntern, arrayDataIntern, functionSuccessIntern, functionErrorIntern);
                        } else if (!omiteNew) {
                            if ($rootScope.networkStatusConnection) { //Tiene conexión a internet??
                                var failFunction = function (msg) {
                                    $scope.errorShow(msg);
                                    $scope.prodNuevo.SKU = data.trim();
                                    if (!$scope.$$phase) $scope.$apply();
                                    $scope.modalNuevoProducto();
                                };
                                $scope.searchProductWithService(data.trim(), null, failFunction, $scope.agregarProductoAlInventario);
                            } else if (omiteNew) {
                                var productoNuevo = {
                                    "id": data.trim(),
                                    "nombre": data.trim(),
                                    "descripcion": "",
                                    "idUnidadDeMedida": 10000,
                                    "cantidad": 0, //????
                                    "idSubcategoria": 100000,
                                    "idFabricante": "77",
                                    "pathSmallBitmap": "productos/" + data.trim() + ".png", //newProduct.smallImagePath.replace("mnt/sdcard/VM/", "")
                                    "codigoBarras": data.trim(),
                                    "precioCompra": 0,
                                    "precioVenta": 0,
                                    "isMultiprod": false,
                                    "isAgranel": "false",
                                    "forzarPrecio": false,
                                    "idDistribuidorExterno": 0,
                                    "idDistribuidorVM": "",
                                    "existenciaMinima": 0,
                                    "existenciaOptima": 0,
                                    "numProdExistencia": 0, //Se cambio por el alta de un nuevo producto, no enviava el inventario
                                    "rotacion": 0,
                                    "favorito": false
                                };
                                $scope.agregarProductoAlInventario(productoNuevo);
                            } else { //Fin if sin inte
                                $scope.prodNuevo.SKU = data.trim();
                                if (!$scope.$$phase) $scope.$apply();
                                $scope.modalNuevoProducto();
                            }
                        }
                    }
                };

                var functionError = function (tx, err) {
                    //console.log("functionErrorIntern Base 1",err);
                    alert("No se encontraron registros");
                    //console.log("No se encontraron registros",JSON.stringify(err));
                };
                dbSql.selectRows("tb_inventario", arrayColumns, condition, arrayData, functionSuccess, functionError);
            }
        }

        $scope.processCodeQuickSale = function (data, setValuesQuickSale) {
            var arrayColumns = ["*"];
            var condition = "codigoBarras = ?";
            var arrayData = [String(data.trim())];

            var functionSuccess = function (tx, rs) {
                if (rs.rows.length > 0) {
                    var objProd = angular.copy(rs.rows.item(0));
                    objProd.productQuickSale = true;
                    objProd.precioVenta = setValuesQuickSale.precioVenta;

                    if (!$('#tipoGanancia').prop('checked')) {
                        // setValuesQuickSale.ganancia=Math.round(setValuesQuickSale.precioVenta*setValuesQuickSale.ganancia)/100;
                        var getSalePrice = (setValuesQuickSale.precioVenta * 100) / (setValuesQuickSale.ganancia + 100);
                        objProd.precioCompra = getSalePrice.toFixed(2);
                        var getProfit = setValuesQuickSale.precioVenta - objProd.precioCompra;
                        setValuesQuickSale.ganancia = getProfit.toFixed(2);
                    } else {
                        var getSalePrice = setValuesQuickSale.precioVenta - setValuesQuickSale.ganancia;
                        objProd.precioCompra = getSalePrice.toFixed(2);
                    }
                    console.log(".:Venta Rapida:.", "venta", objProd.precioVenta, "compra", objProd.precioCompra, "ganancia", setValuesQuickSale.ganancia);

                    objProd.isAgranel = false;
                    $scope.agregarProductoVenta($rootScope.setObjectProductInventory(objProd), undefined, true);
                    $rootScope.buscar();
                } else {
                    //Buscar producto en Base Precargada
                    var arrayColumnsIntern = ["*"];
                    var conditionIntern = "codigoBarras = ?";
                    var arrayDataIntern = [data.trim()];

                    var functionSuccessIntern = function (tx2, rs2) {
                        if (rs2.rows.length > 0) {
                            var objProd = rs2.rows.item(0);
                            objProd.productQuickSale = true;
                            objProd.precioVenta = setValuesQuickSale.precioVenta;

                            if (!$('#tipoGanancia').prop('checked')) {
                                // setValuesQuickSale.ganancia=Math.round(setValuesQuickSale.precioVenta*setValuesQuickSale.ganancia)/100;
                                var getSalePrice = (setValuesQuickSale.precioVenta * 100) / (setValuesQuickSale.ganancia + 100);
                                objProd.precioCompra = getSalePrice.toFixed(2);
                                var getProfit = setValuesQuickSale.precioVenta - objProd.precioCompra;
                                setValuesQuickSale.ganancia = getProfit.toFixed(2);
                            } else {
                                var getSalePrice = setValuesQuickSale.precioVenta - setValuesQuickSale.ganancia;
                                objProd.precioCompra = getSalePrice.toFixed(2);
                            }
                            console.log(".:Venta Rapida:.", "venta", objProd.precioVenta, "compra", objProd.precioCompra, "ganancia", setValuesQuickSale.ganancia);

                            objProd.isAgranel = false;
                            $scope.selectedObjectAction(objProd, true, true);
                            // $scope.agregarProductoVenta($rootScope.setObjectProductInventory(objProd), undefined,true);
                        } else {
                            $scope.messageShow(" <strong>¡Upss no fue posible agregar ese tipo de producto!");
                        }
                    };

                    var functionErrorIntern = function (tx, err) {
                        $scope.messageShow(" <strong>¡Upss no fue posible agregar ese tipo de producto!");
                    };
                    dbSql.makeInDB("SELECT pro.*, plug.precioVenta as precioVentaSugerido, plug.precioCompra as precioCompraSugerido FROM tb_productos pro LEFT join (SELECT * FROM tb_plug_and_sell GROUP BY idProd) plug on (pro.id = plug.idProd) WHERE pro.codigoBarras = ? ", arrayDataIntern, functionSuccessIntern, functionErrorIntern);
                }
            };

            var functionError = function (tx, err) {
                $scope.messageShow(" <strong>¡Upss no fue posible agregar ese tipo de producto!");
            };
            dbSql.selectRows("tb_inventario", arrayColumns, condition, arrayData, functionSuccess, functionError);
        }

        /*
        * Función para procesar el SKU para crear nuevo producto desde davoritos
        */
        $scope.processCodeNewProduct = function (data) {
            var functionSuccess = function (tx, rs) {
                if (rs.rows.length > 0) {
                    var prod = rs.rows.item(0);
                    if (prod.favorito != "true" && prod.favorito != true) {
                        var datasTest = {
                            favorito: true
                        };
                        var arrayCondition = ["id = ?"];
                        var arrayDataCondition = [String(prod.id)];

                        var functionSuccess = function (tx, rs) {
                            $scope.modalNuevoProductoClose();
                            factoryDownload.service5();
                        };
                        dbSql.updateRows("tb_inventario", datasTest, arrayCondition, arrayDataCondition, functionSuccess);
                    } else {//Fin if, no es favorito
                        $scope.modalNuevoProductoClose();
                        $scope.messageShow("<strong>¡Ups!</strong> El producto ya existe en tu inventario y es favorito.");
                    }
                } else {
                    var fSuccess = function (tx, rs) {
                        if (rs.rows.length > 0) {
                            $scope.setNewProduct(rs.rows.item(0));
                        } else {
                            if ($rootScope.networkStatusConnection)
                                $scope.searchProductWithService(data, null, null, $scope.setNewProduct);
                            else
                                $scope.messageShow("No se encontró el producto.");
                            var objProduct = {
                                'codigoBarras': data
                            };

                            $scope.setNewProduct(objProduct);
                        }
                    };
                    dbSql.makeInDB("SELECT * FROM tb_productos WHERE codigoBarras=? ", [String(data)], fSuccess);
                }
            };
            dbSql.makeInDB("SELECT * FROM tb_inventario WHERE codigoBarras=? ", [String(data)], functionSuccess);
        };

        /*
        * Resetear valores del nuevo producto a la modal
        */
        $scope.setNewProduct = function (producto = {}) {
            $scope.prodNuevo = {
                'id': producto.id ? producto.id : "",
                'nombre': producto.nombre ? producto.nombre : "",
                'precioCompra': producto.precioCompra ? producto.precioCompra : 0,
                'precioVenta': producto.precioVenta ? producto.precioVenta : 0,
                'unidadMedida': producto.idUnidadDeMedida ? String(producto.idUnidadDeMedida) : "",
                'categoria': producto.idSubcategoria ? String(producto.idSubcategoria) : "10000",
                'codigo': producto.codigoBarras ? true : false,
                'SKU': producto.codigoBarras ? producto.codigoBarras : "",
                'numProdExistencia': 1,
                'isAgranel': producto.isAgranel === 1 ? 'true' : 'false',
                'forzarPrecio': producto.forzarPrecio === 1 ? true : false,
                'blockName': producto.nombre ? true : false,
                'blockSKUgenerator': producto.codigoBarras ? true : false,
                'blockGranel': (producto.isAgranel === 1 || producto.isAgranel === 0) ? true : false,
                'idDistribuidorExterno': ""
            };
            console.log("$scope.prodNuevo", $scope.prodNuevo);
            if (!$scope.$$phase) $scope.$apply();
        };


        /**
         *	Buscar producto en el servidor
         **/
        $scope.searchProductWithService = function (sku, name, failFunction, funcitonSuccess) {
            // if(!$rootScope.offlineMode){
            //   info.failFunction("<strong>Nota: </strong> No se encontro ningun producto.");
            // }else {
            $scope.errorShow(" <strong>¡Buscando..!</strong> Se esta buscando producto en el servidor VM.");
            var functionParam = function (param) {

                var checksum = getChecksum();
                var textSku = "";
                if (sku) {
                    textSku = sku;
                }
                var textName = "";
                if (name) {
                    textName = name;
                }
                var xml = "<?xml version='1.0' encoding='UTF-8' ?>" +
                    "<buscaProducto type=\"VPP\" idTransSwitch=\"" + generateIdTransaction(infoService.idUsuarioOrigen) + "\" idUsuarioOrigen=\"" + infoService.idUsuarioOrigen + "\" aliasUsuarioOrigen=\"" + infoService.alias + "\" idTipoPago=\"5\" idTiendaVM=\"" + idTienda + "\" >" +
                    "<upc>" + textSku + "</upc>" +
                    "<nombre>" + textName + "</nombre>" +
                    "</buscaProducto>";
                //console.log("xml",xml);
                var cont = {
                    "tienda": parseInt(infoService.idTienda),
                    "msg": xml
                };
                var infoObject = {};
                infoObject.param = param;
                infoObject.checksum = checksum;
                infoObject.failFunction = function (msg) {
                    if (msg) {
                        $scope.errorShow(msg);
                    }
                };
                var fSuccess = function (contEncripter, info) {
                    var request = {
                        "request": {
                            "param": info.param,
                            "cont": contEncripter,
                            "checksum": info.checksum,
                            "@xmlns": "http://xml.netbeans.org/schema/entryAppD00TranslSchema"
                        }
                    };
                    //console.log("request",request);
                    var successTransaction = function (respService) {
                        //console.log("respService",respService);
                        var x2js = new X2JS();
                        var objService = JSON.parse(x2js.xml_str2json(respService).response);
                        if (objService.response.error && objService.response.error != "false") {
                            // $scope.errorShow("¡Error "+objService.response.idError+"! "+objService.response.descripcionError);
                            info.failFunction("¡Error " + objService.response.idError + "! " + objService.response.descripcionError);
                        } else {
                            /* Desencriptar */
                            var fSuccessD = function (respMsgDese, infoD) {
                                var respXml = respMsgDese;
                                var registroResp = x2js.xml_str2json(respXml).productos;
                                //console.log("registroResp",JSON.stringify(registroResp));
                                if (registroResp.__text != "BAD") {
                                    var arrayRows = null;
                                    if (Array.isArray(registroResp.P))
                                        var arrayRows = registroResp.P;
                                    else
                                        var arrayRows = new Array(registroResp.P);

                                    // for (
                                    var i = 0;
                                    // i < arrayRows.length; i++) {
                                    arrayData = arrayRows[i].split("|");

                                    var objProduct = {};
                                    objProduct.id = arrayData[1];
                                    // objProduct._id = "ProductInventory_"+idTienda+"_"+arrayData[2];
                                    objProduct.nombre = arrayData[3];
                                    objProduct.descripcion = arrayData[4];
                                    objProduct.idUnidadDeMedida = 3; //Piezas
                                    objProduct.idSubcategoria = 54; //Otros
                                    objProduct.pathSmallBitmap = "";
                                    objProduct.codigoBarras = arrayData[2];
                                    objProduct.precioCompra = 0;
                                    objProduct.precioVenta = 0;
                                    objProduct.isAgranel = false;
                                    objProduct.numProdExistencia = 0;
                                    objProduct.rotacion = parseFloat(0);
                                    objProduct.favorito = "false";
                                    funcitonSuccess(objProduct);
                                } else { //fin if __text
                                    info.failFunction("<strong>Nota: </strong> No se encontro ningun producto.");
                                }
                            }; //Fin fSuccessD
                            desencriptarThread(objService.response.msg, fSuccessD, info.failFunction, null, objService.response.checksum, infoService.key);

                        } //fin else error
                    };
                    servicioPOST("transaccion", "request=" + JSON.stringify(request), successTransaction, info.failFunction, "Buscando producto en el servidor desde ventas");
                } // fSuccess
                encriptarThread(JSON.stringify(cont), fSuccess, failFunction, infoObject, checksum, infoService.key);
            }; //FIn function param
            getNewParamServiceThread(failFunction, functionParam);
            // }
        };

        $scope.getUnits = function (bndByFilter = false) {
            if (dbSql != null) {
                $scope.units = [];
                var arrayColumns = ["*"];
                var condition = "";
                if (bndByFilter)
                    condition = "unb = 1";

                var arrayData = [];
                var functionSuccess = function (tx, rs) {
                    for (var i = 0; i < rs.rows.length; i++) {
                        $scope.units.push(rs.rows.item(i));
                    }
                    if (!$scope.$$phase) $scope.$apply(); // try{$scope.$apply();}catch(err){}
                };

                dbSql.selectRows("tb_unidad_medida", arrayColumns, condition, arrayData, functionSuccess);


            }
        }

        /**
           * Función para escanear con los diferentes plugins 
           * Scandit inicializado en la variable picker
           * zBar Que se ejecuta en el caso de error de Scandit
           * @param {Boolean} createNewProduct 
           */
        $rootScope.scanCode = function (createNewProduct = false) {
            cordova.plugins.diagnostic.requestCameraAuthorization(function (status) {
                $('.cont_boton_selected').trigger("click");
                $('.cont_boton_selected').click();
                $rootScope.blockBackkeyDown = true;
                $scope.noShowEdit = true;
                var paramScanCode = {};
                paramScanCode.continuousMode = true;
                if (createNewProduct) {
                    paramScanCode.continuousMode = false;
                }
                paramScanCode.isActiveScandit = ($scope.configuracionesGlobales && $scope.configuracionesGlobales.scandit) ? true : false;
                paramScanCode.numberScan = 0;

                $scanCB.scanCode(function (resp) {
                    if (resp.length < 5 || resp.length >= 15 || !(/^\d+$/.test(resp)) || !$.isNumeric(resp)) {
                        console.log("barcode scan ", resp);
                        alert("Lectura incorrecta, por favor inténtalo nuevamente");
                    } else {
                        paramScanCode.numberScan = paramScanCode.numberScan + 1;
                        if (!createNewProduct) {
                            $scope.processCode(resp, true);
                        } else {
                            $scope.processCodeNewProduct(resp)
                        }
                    }
                }, function () {
                    if (createNewProduct || paramScanCode.numberScan == 0) {
                        $scope.errorShow(" <strong>¡Ups!</strong> No fue posible leer el código de barras.");
                    }
                }, paramScanCode);
            }, function (error) {
                $scope.errorShow("Lo sentimos, la cámara de Android ha encontrado un problema. Intente dar permisos en Ajustes > Aplicaciones > AppD00 > Permisos.")
            });
        }

        /**
           * Función para escanear referencias
           * Se usa en pago de servicios y telepeajes
        */
        $scope.scanCodeReferencia = function () {
            //console.log("CLICK scanCodeReferencia ...")
            cordova.plugins.diagnostic.requestCameraAuthorization(function (status) {
                $rootScope.blockBackkeyDown = true;

                var paramScanCode = {};
                paramScanCode.continuousMode = false;
                paramScanCode.isActiveScandit = ($scope.configuracionesGlobales && $scope.configuracionesGlobales.scandit) ? true : false;
                $scanCB.scanCode(function (resp) {
                    setTimeout(function () {
                        $rootScope.blockBackkeyDown = false;
                    }, 1000);
                    $rootScope.selectPS.Referencia = resp;
                    if (!$scope.$$phase) $scope.$apply();
                }, function () {
                    $scope.errorShow(" <strong>¡Ups!</strong> No fue posible leer el código de barras.");
                }, paramScanCode);
            }, function (error) {
                $scope.errorShow("Lo sentimos, la cámara de Android ha encontrado un problema. Intente dar permisos en Ajustes > Aplicaciones > AppD00 > Permisos.")
            });
        }


        $scope.productoAnterior;
        $scope.editNameProduct = false;
        $scope.fillFieldsAdd = function (productData) {

            $scope.productoAnterior = $.extend(true, {}, productData);
            delete $scope.productoAnterior.$$hashKey;

            //console.log("fillFieldsAdd: ",productData);
            $scope.prodEdit.id = productData.id+"";
            // $scope.prodEdit._id= productData._id;
            $scope.prodEdit.nombre = productData.nombre;
            $scope.prodEdit.codigoBarras = productData.codigoBarras;
            $scope.prodEdit.numProdExistencia = productData.numProdExistencia;
            $scope.prodEdit.precioCompra = productData.precioCompra;
            $scope.prodEdit.precioVenta = productData.precioVenta;
            $scope.prodEdit.isAgranel = productData.isAgranel;
            $scope.prodEdit.idUnidadDeMedida = String(productData.idUnidadDeMedida);
            $scope.prodEdit.idSubcategoria = String(productData.idSubcategoria);
            $scope.editNameProduct = $scope.prodEdit.nombre == $scope.prodEdit.codigoBarras;

            //console.log("fillFieldsAdd - $scope.prodEdit",$scope.prodEdit);
            // $scope.prodEdit.pathSmallBitmap = productData.pathSmallBitmap;
            // $scope.prodEdit.pathBigBitmap = productData.pathBigBitmap;
            if (!$scope.$$phase) $scope.$apply(); // try{$scope.$apply();}catch(err){}

        }

        $scope.cleanFieldsEdit = function () {
            $scope.prodEdit.id = "";
            // $scope.prodEdit._id="";
            $scope.prodEdit.nombre = "";
            $scope.prodEdit.codigoBarras = "";
            $scope.prodEdit.numProdExistencia = "";
            $scope.prodEdit.precioCompra = "";
            $scope.prodEdit.precioVenta = "";
            $("#new_product_buy_price").html("");
            $("#new_product_sell_price").html("");
            $scope.prodEdit.idUnidadDeMedida = "";
            $scope.prodEdit.idSubcategoria = "";
        }

        $scope.cleanFields = function () {
            $scope.prodNuevo.id = "";
            $scope.prodNuevo.nombre = "";
            $scope.prodNuevo.codigoBarras = "";
            $scope.prodNuevo.numProdExistencia = "";
            $scope.prodNuevo.precioCompra = "";
            $scope.prodNuevo.precioVenta = "";
            $("#new_product_buy_price").html("");
            $("#new_product_sell_price").html("");
            $scope.prodNuevo.idUnidadDeMedida = "";
            $scope.prodNuevo.idSubcategoria = "";
            $scope.prodNuevo = {};
            if (!$scope.$$phase) $scope.$apply(); // try{$scope.$apply();}catch(err){}
        }

        $scope.modalEditProducto = function () {
            var options = {
                "backdrop": "static"
            }
            //$("#mp-pusher").removeAttr( 'style' );

            $rootScope.blockBackkeyDown = true;
            $scope.bndActiveButtomSave = false;
            if (!$scope.$$phase) $scope.$apply();

            $("#modal-editar-producto").modal(options).on('hidden.bs.modal', function () {
                // if($rootScope.blockBackkeyDownAccion != 3){
                $rootScope.blockBackkeyDown = false;
                // }
            });
            // $("#modal-editar-producto").modal('show');
        }

        $scope.modalEditProductoClose = function () {
            $("#modal-editar-producto").modal('hide');
            $scope.cleanFieldsEdit();
            //$("#mp-pusher").removeAttr( 'style' );

        }

        $scope.modalNuevoProducto = function () {
            var options = {
                "backdrop": "static"
            }
            //$("#mp-pusher").removeAttr( 'style' );

            $rootScope.blockBackkeyDown = true;
            $("#modal-nuevo-producto").modal(options).on('hidden.bs.modal', function () {
                $rootScope.blockBackkeyDown = false;
            });
            // $("#modal-editar-producto").modal('show');
        }

        $scope.modalNuevoProductoClose = function () {
            $("#modal-nuevo-producto").modal('hide');
            //$("#mp-pusher").removeAttr( 'style' );

        }

        /*
        * Distribuidores
        */
        //Abrir modal
        $scope.modalNuevoDistribuidor = function () {
            var options = {
                "backdrop": "static"
            }
            $rootScope.blockBackkeyDown = true;
            $("#modal-distribuidor").modal(options).on('hidden.bs.modal', function () {
                $rootScope.blockBackkeyDown = false;
            });
        }
        //cerrar modal
        $scope.modalNuevoDistribuidorClose = function () {
            $("#modal-distribuidor").modal('hide');
        }

        $scope.validateNewProduct = function () {
            var msg = "";
            if ($scope.prodNuevo.nombre.length < 3)
                msg = " <strong>¡Ups!</strong> El nombre del producto es obligatorio y debe tener al menos 3 caracteres.";
            else if ($scope.prodNuevo.nombre.length > 50)
                msg = " <strong>¡Ups!</strong> El nombre del producto debe tener como máximo 50 caracteres.";
            else if ($scope.prodNuevo.nombre.endsWith('/'))
                msg = " <strong>¡Ups!</strong> El nombre del producto no debe tenerminar con diagonal.";
            else if ($scope.prodNuevo.nombre.includes('\\') || $scope.prodNuevo.nombre.includes('\'') || $scope.prodNuevo.nombre.includes('"') || $scope.prodNuevo.nombre.includes('|'))
                msg = " <strong>¡Ups!</strong> El nombre del producto no debe contener caracteres especiales: \\,\',\" o |.";
            else if ($scope.prodNuevo.precioCompra <= 0)
                msg = " <strong>¡Ups!</strong> El precio compra del producto es invalido";
            else if ($scope.prodNuevo.precioVenta <= 0)
                msg = " <strong>¡Ups!</strong> El precio venta del producto es invalido";
            else if ($scope.prodNuevo.precioCompra >= $scope.prodNuevo.precioVenta)
                msg = " <strong>¡Ups!</strong> El precio compra no puede ser menor ó igual que el precio venta";
            else if ($scope.prodNuevo.numProdExistencia === null || $scope.prodNuevo.numProdExistencia <= 0)
                msg = " <strong>¡Ups!</strong> La existencia del producto es invalido";
            else if ($scope.prodNuevo.idDistribuidorExterno === "")
                msg = " <strong>¡Ups!</strong> El distribudor del producto es invalido";
            else if ($scope.prodNuevo.SKU.length === 0)
                msg = " <strong>¡Ups!</strong> El código de barras es obligatorio.";
            else if ($scope.prodNuevo.isAgranel == 'true' && $scope.prodNuevo.unidadMedida.length === 0)
                msg = " <strong>¡Ups!</strong> La Unidad de Medida del producto es invalido";

            if (msg !== "") {
                $scope.messageShow(msg);
                return false;
            } else {
                return true;
            }
        }

        $scope.validateEditProduct = function () {
            var msg = "";

            if ($scope.editNameProduct && $scope.prodEdit.nombre.length < 3)
                msg = " <strong>¡Ups!</strong> El nombre del producto es obligatorio y debe tener al menos 3 caracteres.";
            else if ($scope.editNameProduct && $scope.prodEdit.nombre.length > 50)
                msg = " <strong>¡Ups!</strong> El nombre del producto debe tener como máximo 50 caracteres.";
            else if ($scope.editNameProduct && $scope.prodEdit.nombre.endsWith('/'))
                msg = " <strong>¡Ups!</strong> El nombre del producto no debe contener diagonal.";
            else if ($scope.editNameProduct && ($scope.prodEdit.nombre.includes('\\') || $scope.prodEdit.nombre.includes('\'') || $scope.prodEdit.nombre.includes('"') || $scope.prodEdit.nombre.includes('|')))
                msg = " <strong>¡Ups!</strong> El nombre del producto no debe contener caracteres especiales: \\,\',\" o |.";
            else if ($scope.prodEdit.precioCompra <= 0)
                msg = " <strong>¡Ups!</strong> El precio compra del producto es invalido";
            else if ($scope.prodEdit.precioVenta <= 0)
                msg = " <strong>¡Ups!</strong> El precio venta del producto es invalido";
            else if ($scope.prodEdit.precioCompra >= $scope.prodEdit.precioVenta)
                msg = " <strong>¡Ups!</strong> El precio compra no puede ser menor ó igual que el precio venta";
            else if ($scope.prodEdit.numProdExistencia === null || $scope.prodEdit.numProdExistencia <= 0)
                msg = " <strong>¡Ups!</strong> La existencia del producto es invalido";

            return msg;
        }

        /*
        * Función para dar de alta un producto si es que no existe en las BDs o en el servidor,
        * si no hay internet lo deja pendiente por sincronizar hasta que se inserte
        * sube el movimiento a FB y si existe, pasa a la siguiente función
        * by Alex 16-04-18
        */

        $scope.aceptarAgregarAlInventario = function () {
            if ($scope.validateNewProduct()) {
                $(".download_text").html("Guardando Producto");
                $('#modalLoading').modal('show');
                if ($scope.prodNuevo.id && $scope.prodNuevo.id != "" && $scope.prodNuevo.id != $scope.prodNuevo.SKU) {
                    $scope.saveNewProduct();
                } else { // Es producto nuevo
                    var producto = angular.copy($scope.prodNuevo);
                    var cont = {
                        "id": 0,
                        "nombre": producto.nombre,
                        "descripcion": producto.nombre,
                        "idSub": (producto.categoria) ? producto.categoria : "10000",
                        "um": (producto.isAgranel === "false") ? 3 : producto.unidadMedida,
                        "upc": producto.SKU,
                        "cantidad": 1,
                        "granel": (producto.isAgranel == "true") ? 1 : 0,
                        "ums": (producto.isAgranel == "false") ? 0 : []
                    };
                    var Transaction = {
                        "userMovil": parseInt(infoService.idTienda),
                        "idDisp": infoService.macAddress,
                        "idUsuarioOrigen": parseInt(infoService.idUsuarioOrigen),
                        "cont": JSON.stringify(cont),
                        "type": "ADP",
                        "cifrado": true
                    };
                    var transactionEncripterResp = Transaction;

                    var failFunction = function () {
                        $scope.messageShow("No se pudo guardar en el servidor, no se podra sincronizar en estos momentos.");
                        $scope.modalNuevoProductoClose();
                        var date = new Date();
                        var fecha = date.getFullYear() + "-" + twoDigitNumber(date.getMonth() + 1) + "-" + twoDigitNumber(date.getDate()) + " " + twoDigitNumber(date.getHours()) + ":" + twoDigitNumber(date.getMinutes()) + ":" + twoDigitNumber(date.getSeconds()) + "." + date.getMilliseconds();
                        var objSinc = {
                            type: "inventarioGranel",
                            timestamp: fecha,
                            object: JSON.stringify(transactionEncripterResp)
                        };

                        var functionSuccess = function () {
                            $rootScope.Array_syncGranel.push(JSON.parse(transactionEncripterResp.cont).upc);
                        };

                        dbSql.insertRow("Synchronization", objSinc, functionSuccess);
                        $scope.saveNewProduct();
                    };

                    if ($rootScope.networkStatusConnection) {
                        var fSuccess = function (TransactionEncripter) {
                            var requestAP = {
                                "request": {
                                    "transaccion": TransactionEncripter,
                                    "@xmlns": "http://xml.netbeans.org/schema/entradaProductosSchema"
                                }
                            };

                            var sucesstransactionAP = function (objService) {
                                if (objService.response.error && objService.response.error != "false") {
                                    failFunction();
                                } else {
                                    var fSuccessDAP = function (respMsgDese) {
                                        var registroResp = JSON.parse(respMsgDese);
                                        if (registroResp) {
                                            var objectNewFirebaseInventory = {
                                                'movilId': parseInt(infoService.idUsuarioOrigen, 10),
                                                'codigoBarras': producto.SKU,
                                                'prodId': registroResp.id,
                                                'cantidad': producto.numProdExistencia,
                                                'precioCompra': producto.precioCompra,
                                                'precioVenta': producto.precioVenta,
                                                'nombre': producto.nombre,
                                                'tipo': 1,
                                                'timeStamp': firebase.database.ServerValue.TIMESTAMP,
                                                'procesado': false,
                                                'distribudor': producto.idDistribuidorExterno,
                                                'favorito': 0,
                                                'fabId': 77,
                                                'subCatId': producto.categoria,
                                                'productoGranel': (producto.isAgranel == 'true'),
                                                'descripcion': producto.nombre,
                                                'unidadMedidaId': parseInt($scope.prodNuevo.unidadMedida, 10)
                                            };

                                            $scope.prodNuevo.id = registroResp.id+"";
                                            if (!$scope.$$phase) $scope.$apply();
                                            $scope.saveNewProduct();
                                            //$scope.writeMovFB(objectNewFirebaseInventory);
                                        } else {
                                            $scope.messageShow("No fue aprobada la transacción");
                                        }
                                    };
                                    desencriptarThread(objService.response.msg, fSuccessDAP, failFunction, null, "", keytransaction);
                                }
                            };

                            servicioGeneralEntryPoint(urlAltaProductos, JSON.stringify(requestAP), sucesstransactionAP, failFunction);
                        };

                        encriptarThread(JSON.stringify(Transaction), fSuccess, failFunction, null, "", keytransaction);
                    } else if (infoService.error) {
                        $scope.messageShow("Error al guardar el producto, no se va a poder sincronizar.");
                        $('#modalLoading').modal('hide');
                        $(".download_text").html("Actualizando Información");
                    } else {
                        failFunction();
                    }
                }//fin else product.id!=""
            }//Fin validate
        }

        /**
        * Función para guardar el producto nuevo favorito y sincronizarlo
        * by Alex 16-04-18
        */
        $scope.saveNewProduct = function () {
            var saveInDB = function () {
                var productoNuevo = {
                    "id": (($scope.prodNuevo.id) ? ($scope.prodNuevo.id) + "" : parseInt($scope.prodNuevo.SKU) + ""),
                    "nombre": $scope.prodNuevo.nombre,
                    "descripcion": $scope.prodNuevo.nombre,
                    "idUnidadDeMedida": (($scope.prodNuevo.isAgranel == 'true') ? parseInt($scope.prodNuevo.unidadMedida) : 0),
                    "cantidad": 0,
                    "idSubcategoria": parseInt($scope.prodNuevo.categoria),
                    "idFabricante": "77",
                    "pathSmallBitmap": ($scope.savePhoto ? "fotosInventario/" + idTienda + "_" + $scope.prodNuevo.SKU + ".png" : "productos/" + $scope.prodNuevo.SKU + ".png"),
                    "codigoBarras": $scope.prodNuevo.SKU,
                    "precioCompra": parseFloat($scope.prodNuevo.precioCompra),
                    "precioVenta": parseFloat($scope.prodNuevo.precioVenta),
                    "isMultiprod": false,
                    "isAgranel": String($scope.prodNuevo.isAgranel),
                    "forzarPrecio": (($scope.prodNuevo.forzarPrecio) ? $scope.prodNuevo.forzarPrecio : false),
                    "idDistribuidorExterno": (($scope.prodNuevo.idDistribuidorExterno !== "") ? $scope.prodNuevo.idDistribuidorExterno : 0),
                    "idDistribuidorVM": "",
                    "existenciaMinima": 0,
                    "existenciaOptima": 0,
                    "numProdExistencia": (($scope.prodNuevo.isAgranel == 'true') ? (parseFloat($scope.prodNuevo.numProdExistencia) * 1000) : parseFloat($scope.prodNuevo.numProdExistencia)),
                    "rotacion": 0,
                    "favorito": true
                };
                factoryDownload.service4(productoNuevo.pathSmallBitmap);

                var functionSuccess = function (rs, rt) {
                    $('#modalLoading').modal('hide');
                    $(".download_text").html("Actualizando Información");
                    $scope.modalNuevoProductoClose();
                    $scope.sendTPVInventory(productoNuevo, true, (($scope.prodNuevo.isAgranel == 'true') ? (parseFloat($scope.prodNuevo.numProdExistencia) * 1000) : parseFloat($scope.prodNuevo.numProdExistencia)));
                    if (!$scope.$$phase) $scope.$apply();
                };

                dbSql.insertRow("tb_inventario", productoNuevo, functionSuccess);
            };

            // if($scope.savePhoto){
            //   var pathImg = idTienda+"_"+$scope.prodNuevo.SKU+".png";
            //   $s3Service.uploadBase64($scope.previewPhoto,'image/png','fotosInventario',function(pathS3){
            //      saveInDB();
            //   },function(){
            //      saveInDB();
            //      $scope.closeModal('modalLoadingInventario');
            // 	   $scope.messageShow("No se pudo guardar la foto en el servidor.");
            //   },2,pathImg);
            // } else {
            saveInDB();
            // }
        };

        /*
        * Generate SKU
        * by Alex 16-04-18
        */
        $scope.generateCode = function () {
            if ($scope.prodNuevo.codigo) {
                var code = Math.floor((Math.random() * 10000000) + 1);
                var code_barre = "0000" + (code);

                var functionSuccess = function (tx, rs) {
                    if (rs.rowsAffected !== 0) {
                        $scope.generateCode();
                    } else {
                        $scope.prodNuevo.SKU = code_barre;
                        if (!$scope.$$phase) $scope.$apply();
                    }
                };
                dbSql.makeInDB("SELECT * FROM tb_inventario WHERE codigoBarras=" + code_barre, [], functionSuccess);

            } else {
                $scope.prodNuevo.SKU = "";
                if (!$scope.$$phase) $scope.$apply();
            }
        };

        /*
        * agregar o restar inventario para nuevo producto
        * by Alex 16-04-18
        */
        $scope.cambiarExistenciaProdNuevo = function (value) {
            if (isNaN($scope.prodNuevo.numProdExistencia))
                $scope.prodNuevo.numProdExistencia = 0;
            if ($scope.prodNuevo.numProdExistencia > 0 || ($scope.prodNuevo.numProdExistencia == 0 && value != -1))
                $scope.prodNuevo.numProdExistencia = $scope.prodNuevo.numProdExistencia + (value);
        }


        // Agreaga de forma temporal un producto, espera un objeto producto
        // $scope.isDisabledBulkProduct = false;
        $scope.agregarProductoAlInventario = function (newProduct) {
            if (newProduct) {
                var bndGranel = false;
                var categoriaId = 10000;
                if (newProduct.isAgranel == true || newProduct.isAgranel == "true") {
                    bndGranel = true;
                }
                if (newProduct.idSubcategoria && newProduct.idSubcategoria !== "") {
                    categoriaId = newProduct.idSubcategoria;
                }

                var productoNuevo = {
                    "id": newProduct.id + "",
                    "nombre": newProduct.nombre,
                    "descripcion": newProduct.descripcion,
                    "idUnidadDeMedida": newProduct.idUnidadDeMedida,
                    "cantidad": 0, //????
                    "idSubcategoria": categoriaId,
                    "idFabricante": ((newProduct.idFabricante) ? newProduct.idFabricante : "77"),
                    "pathSmallBitmap": "productos/" + newProduct.codigoBarras + ".png", //newProduct.smallImagePath.replace("mnt/sdcard/VM/", "")
                    "codigoBarras": newProduct.codigoBarras,
                    "precioCompra": newProduct.precioCompra,
                    "precioVenta": newProduct.precioVenta,
                    "isMultiprod": false,
                    "isAgranel": bndGranel,
                    "forzarPrecio": (newProduct.forzarPrecio) ? true : false,
                    "idDistribuidorExterno": ((newProduct.idDistribuidorExterno) ? newProduct.idDistribuidorExterno : 0),
                    "idDistribuidorVM": "",
                    "existenciaMinima": 0,
                    "existenciaOptima": 0,
                    "numProdExistencia": isNaN(newProduct.numProdExistencia) ? 0 : newProduct.numProdExistencia, //Se cambio por el alta de un nuevo producto, no enviava el inventario
                    "rotacion": 0,
                    "favorito": false
                };
                factoryDownload.service4(productoNuevo.pathSmallBitmap);

                let functionSuccess = function () {
                    $scope.sendTPVInventory(productoNuevo, true); //Enviar Producto Nuevo
                    if (!newProduct.productQuickSale) {
                        productoNuevo.newProduct = true;
                        productoNuevo.plugAndSell = newProduct.plugAndSell;
                        if (newProduct.isAgranel == true || newProduct.isAgranel == "true") {
                            $rootScope.getBulkProductsFromInventory();
                            if (!$scope.$$phase) $scope.$apply(); // try{$scope.$apply();}catch(err){}
                            $scope.activeSection = "granelLoad";
                            if (!$scope.$$phase) $scope.$apply();
                            factoryCatalog.service6(categoriaId);
                        }
                        $scope.modalEditProductoClose();
                    } else {
                        productoNuevo.productQuickSale = newProduct.productQuickSale;
                    }

                    $scope.agregarProductoVenta($rootScope.setObjectProductInventory(productoNuevo), true);

                    // $rootScope.getProductsFromInventory();
                    $rootScope.buscar();
                }

                let functionError = function (error, s) {
                    console.log(error);
                    console.log(s);
                    if (s.message != "could not execute statement due to a constraint failure (19 UNIQUE constraint failed: tb_inventario.codigoBarras)") {
                        Plugin_Alert.showAlert("¡Ups!", "Error al guardar registro", "false");
                    }
                }
                dbSql.insert("tb_inventario", productoNuevo, functionSuccess, functionError);
            } else {
                alert("Error el cargar el producto!");
            }
        }

        // $scope.changeIsDisabledBulkProduct = function(value){
        // 	$scope.isDisabledBulkProduct = value;
        //        if (!$scope.$$phase) $scope.$apply();
        // };


        //Funcion para cambiar el estatus de favorito al producto
        $scope.changeFavorite = function (venta, index, Prod) {

            $http.post('index.html', {
                action: "changeFavorite"
            }).success(function () {
                if (dbSql != null) {
                    let valFavoriteChange = !Prod.favorito;

                    switch (venta) {
                        case 1:
                            $scope.venta1[index].favorito = valFavoriteChange;
                            break;
                        case 2:
                            $scope.venta2[index].favorito = valFavoriteChange;
                            break;
                        default:
                            $scope.venta3[index].favorito = valFavoriteChange;
                            break;
                    }

                    datasTest = {
                        favorito: valFavoriteChange
                    };
                    var arrayCondition = ["id = ?"];
                    var arrayDataCondition = [String(Prod.id)];
                    if (Prod.valuesOld) {
                        arrayDataCondition = [String(Prod.valuesOld.id)];
                    }

                    var functionSuccess = function (tx, rs) {
                        factoryDownload.service5();
                        // $rootScope.getProductsFromInventory();
                        //Send Sincronice
                        if (Prod.valuesOld) {
                            $scope.getObjectProductInventoryToEditSinc(datasTest, Prod.valuesOld.id, true);
                        } else {
                            $scope.getObjectProductInventoryToEditSinc(datasTest, Prod.id, true);
                        }
                    };
                    dbSql.updateRows("tb_inventario", datasTest, arrayCondition, arrayDataCondition, functionSuccess);
                }
            });
        };

        // $scope.namesFunction = ['changeFavorite()', 'changeActiveSection()'];
        // $scope.$watchCollection('namesFunction', function(newNames, oldNames) {
        // 	console.log("newNames",newNames,"oldNames",oldNames);
        // 	alert("Cambiando...");
        // });


        //getProductos bulk
        $scope.changeSectionGranel = function (objCatego) {
            //console.log("Se esta buscando categoria: ",objCatego.nombre, objCatego);
            $scope.closePopTAButton();
            //Resetear catalogo empaginado
            $scope.activeSection = "granelLoad";
            if (!$scope.$$phase) $scope.$apply();

            factoryCatalog.service6(objCatego.id);

            //Marcar el menú
            $(".catego1d, .icon2d").css("color", "#fff");
            $(".cont_boton2d").css("background-color", "#FF6B0B");

        }


        $scope.ventaModificada = "";
        $scope.indexVentaModificada = null;
        $scope.productEditPriceBloqued = false;
        // $scope.ventaModificadaAddVenta=false;
        $scope.editProduct = function (venta, index, Prod) {

            $scope.ventaModificada = "";
            $scope.indexVentaModificada = null;
            $scope.productEditPriceBloqued = false;
            if (dbSql != null) {
                var arrayColumns = ["id, nombre, codigoBarras, CASE WHEN isAgranel == 'true' THEN numProdExistencia/1000 ELSE numProdExistencia END as numProdExistencia, precioCompra, precioVenta, isAgranel, idUnidadDeMedida, idSubcategoria, forzarPrecio"]
                var condition = "id = ?";
                if (Prod.valuesOld) {
                    var arrayDataCondition = [String(Prod.valuesOld.id)];
                } else {
                    var arrayDataCondition = [String(Prod.id)];
                }
                $scope.ventaModificada = venta;
                $scope.indexVentaModificada = index;
                var functionSuccess = function (tx, rs) {
                    // validación para que no truene el query
                    if (rs.rows.length > 0) {
                        $scope.productEditPriceBloqued = (String(rs.rows.item(0).forzarPrecio) == "true");
                        $scope.fillFieldsAdd(rs.rows.item(0));
                        //$("#mp-pusher").removeAttr( 'style' );
                        $scope.modalEditProducto();
                    }
                };
                dbSql.selectRows("tb_inventario", arrayColumns, condition, arrayDataCondition, functionSuccess);
            }
        }

        $scope.bndActiveButtomSave = false;
        $scope.changeValueByButtomActive = function () {
            $scope.bndActiveButtomSave = true;
            if (!$scope.$$phase) $scope.$apply();


        }






        //Funcion Para Guardar cambios del Producto Nuevo
        $scope.saveEditProduct = function () {
            document.activeElement.blur();
            let msgEditProduct = $scope.validateEditProduct();
            if (msgEditProduct == "") {

                if ($("#modal-editar-producto #new_product_buy_price").val() == 0) {
                    $scope.errorShow(" <strong>¡Ups!</strong> El precio de compra no puede ser cero.");
                    return;
                }

                console.log("Cambiar isAgranel a granel");
                if ($scope.prodEdit.isAgranel == "true" || $scope.prodEdit.isAgranel == true) {
                    if ($rootScope.numberValidate($scope.prodEdit.numProdExistencia, true, false)) {
                        $scope.messageShow(" <strong>¡Upss las cantidad es invalida!", 5000);
                        return;
                    }
                    $scope.prodEdit.numProdExistencia = $scope.prodEdit.numProdExistencia * 1000;
                    //console.log("$scope.prodEdit.numProdExistencia",$scope.prodEdit.numProdExistencia);
                } else {
                    if ($rootScope.numberValidate($scope.prodEdit.numProdExistencia, true, true)) {
                        $scope.messageShow(" <strong>¡Upss las cantidad es invalida!", 5000);
                        return;
                    }
                }
                //console.log("saveEditProduct - $scope.prodEdit: ",$scope.prodEdit);
                datasTest = angular.copy($scope.prodEdit);
                // if(!datasTest.profit){
                // 	datasTest.profit = parseFloat(datasTest.precioVenta)-parseFloat(datasTest.precioCompra);
                // }
                //console.log("datasTest: ",datasTest);
                var arrayCondition = ["id = ?"];
                var arrayDataCondition = [$scope.prodEdit.id];
                var functionSuccess = function (tx, rs) {

                    var antes = $.extend(true, {}, $scope.productoAnterior);
                    var despues = $.extend(true, {}, $scope.prodEdit);
                    guardarAjusteEnFirebase(antes, despues);

                    factoryDownload.service5();
                    // factoryCatalog.service6();
                    // $rootScope.getProductsFromInventory();

                    // if(!$scope.ventaModificadaAddVenta){

                    var indiceOtraVenta = findProductOtherSale();

                    if (typeof $scope.venta1[$scope.indexVentaModificada] != "undefined" && $scope.venta1[$scope.indexVentaModificada].statusMultiproduct) {
                        if ($scope.ventaModificada == 1) {
                            $scope.updateListSale($scope.venta1[$scope.indexVentaModificada], $scope.prodEdit, $scope.venta1, 1);
                            // $scope.removeMultiProductos(null,angular.copy($scope.venta1),1, false);
                            if (indiceOtraVenta != -1) {
                                $scope.updateListSale($scope.venta2[indiceOtraVenta], $scope.prodEdit, $scope.venta2, 2);
                            }
                        } else if ($scope.ventaModificada == 2) {
                            $scope.updateListSale($scope.venta2[$scope.indexVentaModificada], $scope.prodEdit, $scope.venta2, 2);
                            // $scope.removeMultiProductos(null,angular.copy($scope.venta2),2, false);
                            if (indiceOtraVenta != -1) {
                                $scope.updateListSale($scope.venta1[indiceOtraVenta], $scope.prodEdit, $scope.venta1, 1);
                            }
                        } else {
                            $scope.updateListSale($scope.venta3[$scope.indexVentaModificada], $scope.prodEdit, $scope.venta3, 3);
                            // $scope.removeMultiProductos(null,angular.copy($scope.venta3),3, false);
                        }
                    } else {
                        if ($scope.ventaModificada == 1) {
                            $scope.total1 += ($scope.prodEdit.precioVenta * $scope.venta1[$scope.indexVentaModificada].numProdExistencia) - ($scope.venta1[$scope.indexVentaModificada].precioVenta * $scope.venta1[$scope.indexVentaModificada].numProdExistencia);
                            $scope.updateListSale($scope.venta1[$scope.indexVentaModificada], $scope.prodEdit, $scope.venta1, 1);
                            if (indiceOtraVenta != -1 && typeof $scope.venta2[indiceOtraVenta] != "undefined") {
                                $scope.total2 += ($scope.prodEdit.precioVenta * $scope.venta2[indiceOtraVenta].numProdExistencia) - ($scope.venta2[indiceOtraVenta].precioVenta * $scope.venta2[indiceOtraVenta].numProdExistencia);
                                $scope.updateListSale($scope.venta2[indiceOtraVenta], $scope.prodEdit, $scope.venta2, 2);
                            }
                            // $scope.removeMultiProductos(null,angular.copy($scope.venta1),1, false);
                        } else if ($scope.ventaModificada == 2) {
                            $scope.total2 += ($scope.prodEdit.precioVenta * $scope.venta2[$scope.indexVentaModificada].numProdExistencia) - ($scope.venta2[$scope.indexVentaModificada].precioVenta * $scope.venta2[$scope.indexVentaModificada].numProdExistencia);
                            $scope.updateListSale($scope.venta2[$scope.indexVentaModificada], $scope.prodEdit, $scope.venta2, 2);
                            if (indiceOtraVenta != -1 && typeof $scope.venta1[indiceOtraVenta] != "undefined") {
                                $scope.total1 += ($scope.prodEdit.precioVenta * $scope.venta1[indiceOtraVenta].numProdExistencia) - ($scope.venta1[indiceOtraVenta].precioVenta * $scope.venta1[indiceOtraVenta].numProdExistencia);
                                $scope.updateListSale($scope.venta1[indiceOtraVenta], $scope.prodEdit, $scope.venta1, 1);
                            }
                            // $scope.removeMultiProductos(null,angular.copy($scope.venta2),2, false);
                        } else {
                            $scope.total3 += ($scope.prodEdit.precioVenta * $scope.venta3[$scope.indexVentaModificada].numProdExistencia) - ($scope.venta3[$scope.indexVentaModificada].precioVenta * $scope.venta3[$scope.indexVentaModificada].numProdExistencia);
                            $scope.updateListSale($scope.venta3[$scope.indexVentaModificada], $scope.prodEdit, $scope.venta3, 3);
                            // $scope.removeMultiProductos(null,angular.copy($scope.venta3),3, false);
                        }
                    }
                    //console.log("$scope.prodEdit: ",$scope.prodEdit);

                    $scope.ventaModificada.precioVenta = $scope.precioVenta;

                    $scope.modalEditProductoClose();

                    //Send sincronice
                    let diffInventario = despues.numProdExistencia - antes.numProdExistencia;
                    if ($scope.prodEdit.isAgranel == "true" || $scope.prodEdit.isAgranel == true) {
                        diffInventario = despues.numProdExistencia - (antes.numProdExistencia*1000);
                    }else{
                        diffInventario = despues.numProdExistencia - antes.numProdExistencia;
                    }
                    if (datasTest.valuesOld) {
                        $scope.getObjectProductInventoryToEditSinc(datasTest, datasTest.valuesOld.id, true, diffInventario);
                    } else {
                        $scope.getObjectProductInventoryToEditSinc(datasTest, datasTest.id, true, diffInventario);
                    }
                };
                dbSql.updateRows("tb_inventario", datasTest, arrayCondition, arrayDataCondition, functionSuccess);

            } else {
                /*if (parseFloat($("#modal-editar-producto #new_product_buy_price").val()) != "NaN" && parseFloat($("#modal-editar-producto #new_product_sell_price").val()) != "NaN" &&
                    parseFloat($("#modal-editar-producto #new_product_buy_price").val()) > parseFloat($("#modal-editar-producto #new_product_sell_price").val())) {
                    $scope.errorShow(" <strong>¡Ups!</strong> El precio de Compra no puede ser mayor que el precio de Venta.");
                    //console.log("Error, llene todos los campos");
                } else {
                    $scope.errorShow(" <strong>¡Ups!</strong> Es necesario llenar todos los campos.");
                    console.log("Error, llene todos los campos");
                }*/
                $scope.errorShow(msgEditProduct);
                console.log(msgEditProduct);
            }



        }

        function findProductOtherSale() {
            var venta;
            var indice = -1;
            if ($scope.ventaModificada == 1) {
                venta = $scope.venta1;
            } else {
                venta = $scope.venta2;
            }
            for (var i = 0; i < venta.length; i++) {
                if (venta[i].codigoBarras = $scope.prodEdit.codigoBarras) {
                    indice = i;
                    break;
                }
            }
            return indice;
        }

        function guardarAjusteEnFirebase(antes, despues) {
            //console.log("!guardarAjusteEnFirebase");

            var dateFormatted = new Date();
            var m = dateFormatted.getMonth();
            m++;
            m = m < 10 ? "0" + m : m;
            var d = dateFormatted.getDate() < 10 ? "0" + dateFormatted.getDate() : dateFormatted.getDate();
            var min = dateFormatted.getMinutes() < 10 ? "0" + dateFormatted.getMinutes() : dateFormatted.getMinutes();
            var s = dateFormatted.getSeconds() < 10 ? "0" + dateFormatted.getSeconds() : dateFormatted.getSeconds();
            var dateString = dateFormatted.getUTCFullYear() + "-" + m + "-" + d + " " + dateFormatted.getHours() + ":" + min + ":" + s;

            var ajuste = {
                fechaHora: dateString,
                antes: antes,
                despues: despues
            };

            var newKey = firebase.database().ref("Tiendas/" + idTienda).child('ajustesInventario').push().key;
            firebase.database().ref("Tiendas/" + idTienda + "/ajustesInventario/" + newKey).set(ajuste);

            $("#editarVentaToast").fadeIn();
            setTimeout(function () {
                $("#editarVentaToast").fadeOut();
            }, 3000);
        };

        //Actualizar la lista de las ventas
        $scope.updateListSale = function (prodList, dataNew, arrayProducts, ventaIndex) {
            if (prodList.isAgranel != "true" && prodList.isAgranel != true && !prodList.statusMultiproduct) {
                //console.log("updateListSale:",prodList.precioVenta);
                for (var i = 0; i < arrayProducts.length; i++) {
                    if (arrayProducts[i].id == prodList.id) {
                        arrayProducts[i].id = dataNew.id;
                        arrayProducts[i].codigoBarras = dataNew.codigoBarras;
                        arrayProducts[i].precioCompra = dataNew.precioCompra;
                        arrayProducts[i].nombre = dataNew.nombre;
                        arrayProducts[i].precioVenta = dataNew.precioVenta;
                        if (arrayProducts[i].newSalePrice != undefined) {
                            arrayProducts[i].newSalePrice = dataNew.precioVenta;
                        }
                        arrayProducts[i].totalExistencia = dataNew.numProdExistencia;
                    }

                }
                $scope.removeMultiProductos(null, angular.copy(arrayProducts), ventaIndex, false, true);
            } else if (prodList.isAgranel != "true" && prodList.isAgranel != true && prodList.statusMultiproduct) {

                for (var i = 0; i < arrayProducts.length; i++) {
                    if (arrayProducts[i].id == prodList.id) {
                        if (arrayProducts[i].isOferta == 0) {
                            arrayProducts[i].precioVenta = dataNew.precioVenta * arrayProducts[i].valuesOld.cantidadPaquete;
                            arrayProducts[i].valuesOld.precioUnitario = dataNew.precioVenta;
                            arrayProducts[i].valuesOld.precioVenta = dataNew.precioVenta;
                        }
                        arrayProducts[i].precioCompra = dataNew.precioCompra;
                        arrayProducts[i].totalExistencia = dataNew.numProdExistencia;
                    }

                }
                $scope.removeMultiProductos(null, angular.copy(arrayProducts), ventaIndex, false, true);
            } else {
                $scope.valor_medida = prodList.numProdExistencia;
                var index = 0; //SI NO EXISTE LA UNIDAD 1, AGREGA LA UNIDAD SELECCIONADA PRIMERO
                if (prodList.isAgranel) {
                    for (var i = 0; i < (prodList.infoGranel).length; i++) {
                        if (prodList.infoGranel[i].quantityGranel == 1) {
                            index = i;
                            break;
                        }
                    }
                }
                //Accion como el cambio changeGranelValue
                //$scope.valor_medida=valueStockAdd;
                $scope.valorCostoXmedida = "";
                //prodList.precioVenta = dataNew.precioVenta;
                prodList.precioVentaUnidad = dataNew.precioVenta;
                prodList.nombre = dataNew.nombre;
                $scope.productWithGranel = angular.copy(prodList);

                if (!isNaN($scope.productWithGranel.precioVentaUnidad) && !isNaN($scope.valor_medida)) {
                    $scope.eliminarProductoVenta($scope.indexVentaModificada);

                    //Calcular precio por deferentes tipos de granel
                    $scope.valorCostoXmedida = ($scope.productWithGranel.precioVentaUnidad * $scope.valor_medida);
                    prodList.precioVenta = $scope.valorCostoXmedida;
                    if (prodList.isAgranel) {
                        prodList.infoGranel[index].precioVenta = $scope.valorCostoXmedida;
                    }

                    //Calcular la cantidad a descontar
                    var stockDescount = $scope.valor_medida * 1000;
                    $scope.productWithGranel.precioVenta = dataNew.precioVenta;
                    var infoGranel;
                    var rId;
                    if (prodList.isAgranel) {
                        infoGranel = prodList.infoGranel[index].descriptionGranel
                        rId = prodList.infoGranel[index].rId
                    }

                    $scope.productInfoGranel = {
                        "precioVenta": $scope.valorCostoXmedida,
                        "stockDescount": stockDescount,
                        "numProdExistencia": $scope.valor_medida,
                        "descriptionGranel": infoGranel,
                        "rId": rId,
                        "quantityGranel": 1,
                        "totalExistencia": dataNew.numProdExistencia
                    };

                    //console.log("valida productInfoGranel",$scope.productInfoGranel);
                    $scope.agregarProductoVentaGranel();
                }
                $scope.removeMultiProductos(null, angular.copy(arrayProducts), ventaIndex, false);
            }
        };

        $scope.cambiarExistencia = function (valor) {
            var nuevoValor = parseFloat($("#product_detail_stock").val()) + valor;
            if (valor * valor < 1) {
                nuevoValor = nuevoValor.toFixed(3);
            }

            if (nuevoValor >= 0) {
                $("#product_detail_stock").val(nuevoValor);
                $scope.prodEdit.numProdExistencia = nuevoValor;
            } else {
                nuevoValor = 0;
                $("#product_detail_stock").val(nuevoValor);
                $scope.prodEdit.numProdExistencia = nuevoValor;
            }
        };



        $scope.isFavorite = function () {
            //console.log("isFavorite click");
            if ($("#detail_favorite2").hasClass("btn-default") == true) {
                $("#detail_favorite2").addClass("btn-warning");
                $("#detail_favorite2").removeClass("btn-default");
            } else {
                $("#detail_favorite2").removeClass("btn-warning");
                $("#detail_favorite2").addClass("btn-default");
            }
        };
        // $scope.$watch('venta', function(newVal, oldVal) {
        // 	console.log(newVal, oldVal)
        // });
        // $scope.$watch('recarga', function(newVal, oldVal) {
        // 	console.log(newVal, oldVal)
        // });
        // $scope.$watch('valor1', function(newVal, oldVal) {
        // 	console.log(newVal, oldVal)
        // });
        // $scope.$watch('valor2', function(newVal, oldVal) {
        // 	console.log(newVal, oldVal)
        // });

        /**
         * Cambia el estado de las pantallas de tiempo aire. Si das click a un carrier de tiempo aire,
         * te cambia a la pantalla para seleccionar la cantidad a recargar de ese carrier.
         * recarga = false para ver los carriers y recarga = true seleccionar la cantidad
         * a recargar de ese carrier.
         */
        $scope.cambiarValorRecarga = function (valor, compania) {
            //console.log("valor", valor);
            //console.log("compañia",compania.carrier);

            $scope.recarga = valor;
            $scope.modalDataTA = {};
            if (compania.carrier.toLowerCase() === "iusacell")
                $scope.modalDataTA.selectCampania = "iusacel";
            else
                $scope.modalDataTA.selectCampania = compania.carrier.toLowerCase();
            $scope.compania = compania.carrier;
            $scope.catalogCompanyPrice = [];

            if ($scope.compania == "Telcel") {
            }

            if (dbSql != null) {
                var arrayData = [compania.id];

                var functionSuccess = function (tx, rs) {
                    for (var i = 0; i < rs.rows.length; i++) {
                        $scope.catalogCompanyPrice.push(rs.rows.item(i));
                    }
                    if ($scope.modalDataTA.selectCampania === "telcel") {
                        $scope.changeSaleTelcel('airtime');
                    }
                    else {
                        $modalVM.close(3);
                        var dataModal = {
                            buttonCloseModal: true,
                            blockModal: true,
                            idContent: "modal-ta-generico",
                            activeButtonAcept: false,
                            activeButtonCancel: false,
                        };

                        $timeout(function () {
                            $modalVM.html(dataModal);
                        }, 100);
                    }
                    if (!$scope.$$phase) $scope.$apply(); // try{$scope.$apply();}catch(err){}
                };

                dbSql.makeInDB('SELECT mon.*, car.carrier,car.tipoDeTransaccion  FROM tb_montos_ta_banca mon INNER JOIN tb_carries car ON mon.id_carrier = car.id WHERE id_carrier = ?', arrayData, functionSuccess);
            }


            /* Cambia la sección del teclado activa. */
            // $scope.changeActiveSection("ta");
        }

        $scope.copiaRecargas1 = [];
        $scope.copiaRecargas2 = [];
        $scope.copiaRecargas3 = [];

        // Agregar recarga de tiempo aire a la venta

        $scope.agregarRecargaVenta = function (recarga) {


            var value = {
                // _id: recarga.carrier+"_"+recarga.monto_TA,
                id: "999" + recarga.id_carrier + "1" + recarga.carrier + "" + recarga.monto_TA,
                precioVenta: parseFloat(recarga.monto_TA),
                precioCompra: recarga.monto_TA,
                nombre: recarga.carrier + " $" + recarga.monto_TA,
                codigoBarras: "999" + recarga.id_carrier + "1" /*1 Es ID de Recarga*/ + ("000" + parseInt(recarga.monto_TA)).slice(-4),
                numProdExistencia: 1,
                profit: 0,
                isAgranel: false,
                carrier: recarga.carrier,
                retos: "0",
                idReto: "",
                path: "",
                carrierSale: true,
                statusCarrier: "pending",
                type: recarga.tipoDeTransaccion
            };
            $rootScope.carrierRetos.forEach(function (carrierReto) {
                if (carrierReto.carrier == value.carrier) {
                    value.retos = "1";
                    value.idReto = carrierReto.idReto;
                }
            });

            $scope.closeModalCatalogTA();

            $scope.agregarProductoVenta(value, undefined, true);

        };

        /*
         * Generar servicio
         */
        $scope.objectServicePaymentSelected = {};
        $rootScope.selectPS = {};
        $scope.showSegundaPantallaPS = false;
        $scope.showSucessPS = false;
        $scope.donePS = true;

        $scope.generateService = function (objService, notFundImages) {

            $scope.objectServicePaymentSelected = {};
            $rootScope.selectPS = {};
            $rootScope.htmlCodeService = "";
            $scope.showSegundaPantallaPS = false;
            $scope.showSucessPS = false;
            $scope.donePS = true;

            if (!$rootScope.$$phase) $rootScope.$apply();

            $scope.objectServicePaymentSelected.objectService = angular.copy(objService);
            $rootScope.selectPS = angular.copy(objService);

            if (!notFundImages) {
                $scope.objectServicePaymentSelected.objectService.notFundImages = "true";
                $rootScope.selectPS.notFundImages = "true";
            }

            if (!$scope.$$phase) $scope.$apply();
            $modalVM.close(3);
            $scope.modalPagoServicio();
        }

        /**
         *
         **/
        $scope.getNewViewServicePayment = function () {
            var prod = {};
            prod.paymentService = $scope.objectServicePaymentSelected.objectService;

            //$scope.generateCosumoService(prod, true);
            console.log('getNewViewServicePayment');

            $rootScope.selectPS.saldoPS = "";
            $rootScope.selectPS.folioPS = "";
            if ($rootScope.selectPS.consulta != "false") {
                //Rutina de consulta de saldo
                console.log('getNewViewServicePayment consulta saldo ' + $rootScope.selectPS.Referencia);
                var service = $rootScope.selectPS;
                //var service = prod.paymentService;
                $scope.generateConsultaPS(service);
            } else {
                //Pintar segunda pantalla
                $scope.showSegundaPantallaPS = true;
            }
        };

        /*
        * Consulta de Saldo Pago de servicios
        */
        $scope.generateConsultaPS = function (prod) {
            $("#inactivar_modalTA").removeClass("hide");
            console.log('Referencia ' + prod.Referencia);

            if (!$rootScope.$$phase)
                $rootScope.$apply();

            var failFunction = function (msg, time) {
                if (msg) {
                    $scope.messageShow(msg, time);
                }
                $("#inactivar_modalTA").addClass("hide");
                $rootScope.blockBackkeyDown = false;
                $scope.showPrimeraPantallaPS = true;
                $scope.showSegundaPantallaPS = false;
            };

            if (prod.Referencia != '' && prod.Referencia) {
                var date = new Date();
                $scope.ventaIdPS = (($scope.idTicketBySale[$scope.venta]) ? $scope.idTicketBySale[$scope.venta] : date.getTime());

                var functionParam = function (param) {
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
                            bolsaTA: ($rootScope.selectPS.checkBolsaComisionTA) ? 1 : 0
                        }
                    };

                    console.log('consultaPS cont ' + JSON.stringify(cont));

                    var cantidadIntentos = 12;
                    var intento = 0;
                    var requestTelepeajes = null;

                    var fSuccess = function (ContEncripter) {

                        if (requestTelepeajes == null) {
                            requestTelepeajes = {
                                "request": {
                                    "cont": ContEncripter,
                                    "param": param
                                }
                            };
                        }

                        if (intento < cantidadIntentos) {
                            intento++;
                            var tiempoEspera = 10000;//10 Segundos
                            if (intento > 1) {
                                tiempoEspera = 10000;//10 Segundos
                                console.log("Espera para enviar reintento " + tiempoEspera + "milis");
                            } else {
                                tiempoEspera = 0;
                            }

                            var successTransactionTelepeajes = function (objService) {

                                if (objService.response.error && objService.response.error != "false") {

                                    if (objService.response.idError === "-3") {//Transaccion en proceso
                                        fSuccess(ContEncripter);
                                    } else {
                                        failFunction("¡Error " + objService.response.idError + "! " + objService.response.msg, 5500);
                                    }

                                } else {
                                    var fSuccessD = function (registroResp) {
                                        console.log(registroResp);
                                        var objResp = JSON.parse(registroResp);
                                        $rootScope.selectPS.saldoPS = objResp.saldoPS;
                                        $rootScope.selectPS.folioPS = objResp.idTransaccion;

                                        if (objResp.comision !== null && objResp.comision !== "") {
                                            $rootScope.selectPS.comision = objResp.comision;
                                        }

                                        $scope.modalPagoServicio();
                                        $("#inactivar_modalTA").addClass("hide");
                                        //$scope.showPrimeraPantallaPS = false;
                                        //$scope.showSegundaPantallaPS = true;
                                        console.log('Saldo PS ' + $rootScope.selectPS.saldoPS + ' Folio PS ' + $rootScope.selectPS.folioPS + ' comision Proveedor ' + $rootScope.selectPS.comision);
                                        //$("#modal-pagoServicio").modal("hide");
                                        //$("#modal-pagoServicio2").modal("show");
                                        $scope.showSegundaPantallaPS = true;
                                        if (!$scope.$$phase) $scope.$apply();
                                    }
                                    desencriptarThread(objService.response.msg, fSuccessD, failFunction, null, null, infoService.key);
                                }
                            }
                            setTimeout(function () {
                                servicioPOSTRecargaPS(JSON.stringify(requestTelepeajes), successTransactionTelepeajes, fSuccess, 150 * 1000);
                            }, tiempoEspera);

                        } else {
                            failFunction("<strong>¡Ups!</strong> Verifique la información.", 5500);
                            console.log('Verifique la información. 4');
                        }
                    }
                    encriptarThread(JSON.stringify(cont), fSuccess, failFunction, null, "", infoService.key);
                };

                getNewParamServiceThreadLamda(failFunction, functionParam, passphrase);

            } else {
                failFunction("<strong>¡Ups!</strong> Verifique la información.", 5500);
                console.log('Verifique la información. 3');
            }
        }

        $rootScope.htmlCodeService = "";
        $scope.prodPaymentService = {};
        $scope.generateViewService = function (objService, viewForm, errorPago, errorView, exitoPago) {
            console.log("objService", objService, "viewForm", viewForm, "errorPago", errorPago, "errorView", errorView, "exitoPago", exitoPago);
            //console.log("viewForm",viewForm);
            $scope.prodPaymentService = {};
            $scope.prodPaymentService = objService;
            $rootScope.htmlCodeService = "";
            if (!$rootScope.$$phase) $rootScope.$apply();

            //DATOS PARA ENVIO DE COMPROBANTE
            $scope.dataEnvio = {};
            $scope.dataEnvio.data = [];
            $scope.dataEnvio.condicion = $scope.responsePagoServicios.leyenda;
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

            if ($rootScope.selectPS.referencia2 != "false") {
                $scope.dataEnvio.data.push(
                    {
                        'nombre': "DV",
                        'valor': $rootScope.selectPS.DigitoVerificador
                    }
                );
            }

            if (exitoPago) {

                var dataRetoVMPendiente = {
                    cant: 1,
                    fechaVenta: $recursosVM.formatDatetoString(new Date(), "yyyy-mm-dd hh:mm:ss.ii"),
                    idMovil: parseInt(infoService.idUsuarioOrigen),
                    idOferta: 0,
                    idProd: -2,
                    idTienda: parseInt(idTienda),
                    idVenta: $scope.idTicketBySale[$scope.venta],
                    tipoVenta: 3,
                    carrier: $rootScope.selectPS.nombre,
                    monto: $rootScope.selectPS.Monto,
                    odrId: 0,
                    status: 1,
                };

                var newKeyTA = firebase.database().ref("retosVMPendientes").child('web1').push().key;
                firebase.database().ref("retosVMPendientes/web1/" + newKeyTA).set(dataRetoVMPendiente);
            }

            $scope.showSegundaPantallaPS = false;
            $scope.showSucessPS = true;
            if ((viewForm instanceof Object)) {
                $scope.modalPagoServicio();
                $("#inactivar_modalTA").addClass("hide");
            }
            if (!$scope.$$phase) $scope.$apply();

        }
        //Funcion para continuar con la venta
        $scope.continuePaymentServiceofSales = function () {
            var validaEnvio = true;
            if ($scope.donePS) {
                $scope.donePS = false;
                if ($scope.viewContentEnvioPS) {

                    if ($scope.viewEnvioCorreo && $scope.comprobanteServicio.correoEnvio == "") {
                        //console.log("entro correo vacio");
                        validaEnvio = false;
                    }
                    if ($scope.viewEnvioCorreo && !$rootScope.validateEmail($scope.comprobanteServicio.correoEnvio)) {
                        //console.log("entro valida correo");
                        validaEnvio = false;
                    }
                    if ($scope.viewEnvioTelefono && String($scope.comprobanteServicio.telefonoEnvio) == "") {
                        //console.log("entro telefono vacio");
                        validaEnvio = false;
                    }
                    if ($scope.viewEnvioTelefono && $rootScope.numberValidate($scope.comprobanteServicio.telefonoEnvio, true, true)) {
                        //console.log("entro validador numero");
                        validaEnvio = false;
                    }
                    if ($scope.viewEnvioTelefono && String($scope.comprobanteServicio.telefonoEnvio).length != 10) {
                        //console.log("entro tamaño telefono");
                        validaEnvio = false;
                    }
                }

                if (validaEnvio) {
                    $scope.modalPagoServicioClose();
                    $scope.generarComprobanteServicio();
                    if ($scope.viewContentEnvioPS)
                        $scope.envioComprobanteServicio();
                    //            $scope.modalPagoServicioClose();
                    $scope.ProcesoPagoServicioVenta();
                } else {
                    $rootScope.warningMessage("<br> Ingrese sus datos de envio correctamente.");
                }
            }
        };

        //Funcion para reintentar un pago de servicio.
        $scope.reloadPaymentService = function () {
            $scope.removePaymentServiceofSales();
            setTimeout(function () {
                $scope.changeCatalogService();
            }, 500)
        }
        //Funcion para quitar un pago de servicio de la venta.
        $scope.removePaymentServiceofSales = function () {
            $scope.modalPagoServicioClose();
            //console.log("$scope.processedObjectPaymentService",$scope.processedObjectPaymentService);
            // $scope.processedObjectPaymentService
            var saleInTheMoment = [];
            if ($scope.venta == 1) {
                saleInTheMoment = $scope.venta1;
            } else if ($scope.venta == 2) {
                saleInTheMoment = $scope.venta2;
            } else {
                saleInTheMoment = $scope.venta3;
            }

            for (var i = saleInTheMoment.length - 1; i >= 0; i--) {
                if (saleInTheMoment[i]._id == $scope.processedObjectPaymentService._id) {
                    //console.log("SE esta eliminando el id i = ",i);
                    $scope.eliminarProductoVenta(i);
                    break;
                }
            }
            $scope.processedObjectPaymentService = {};
        }

        $scope.generatePaymentService = function () {
            console.log('click generatePaymentService');
            if ($rootScope.selectPS.Monto > 0) {
                //if ($scope.validateFormXML()) {
                if ($rootScope.selectPS.referencia2 != "false") {
                    //Debe traer DV
                    if ($rootScope.selectPS.DigitoVerificador != "") {
                        $scope.addPaymentServiceToSale();
                    } else {
                        $scope.messageShow(" <strong>¡Ups!</strong> Es necesario llenar todos los campos.");
                    }

                } else {
                    $scope.addPaymentServiceToSale();
                }

            } else { //Fin IF $scope.validateFormXML
                $scope.messageShow(" <strong>¡Ups!</strong> Es necesario llenar todos los campos.");
            }
        }

        //Validar form XML
        $scope.validateFormXML = function () {
            var bndReturn = true;
            $(".content_modalPagoServicio input").each(function () { //[type=text]
                console.log("$(this).val()", $(this).val(), $(this));
                if ($(this).val() == "") {
                    bndReturn = false;
                }
            });
            return bndReturn;
        }

        // Agregar ps a la venta

        $scope.addPaymentServiceToSale = function () {
            var date = new Date();
            $scope.prodPaymentService = $rootScope.selectPS;
            var value = {
                // _id: $scope.prodPaymentService.SKU+"_"+date.getTime(),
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
                statusPaymentService: "pending",
                //campos: campos
                campos: ""
            };

            console.log('addPaymentServiceToSale ' + JSON.stringify(value));
            $rootScope.carrierRetos.forEach(function (carrierReto) {
                if (carrierReto.carrier == $scope.prodPaymentService.nombre) {
                    value.retos = "1";
                    value.idReto = carrierReto.idReto;
                }
            });

            $scope.modalPagoServicioClose();
            $(".opacity_page").click();

            //console.log("venta", value);

            $scope.agregarProductoVenta(value, undefined, true);

        };
        $scope.processedObjectPaymentService = {};


        /*
        * FUNCION DE PAGO DE SERVICIOS LAMBDA
        */
        $scope.generatePaymentPS = function (prod) {
            $("#inactivar_modalTA").removeClass("hide");
            $scope.processedObjectPaymentService = {};

            console.log('$scope.generatePaymentPS ' + JSON.stringify(prod));

            if (!$rootScope.$$phase)
                $rootScope.$apply();

            var failFunction = function (msg, time) {
                if (msg) {
                    $scope.messageShow(msg, time);
                }
                $("#inactivar_modalTA").addClass("hide");
                $scope.startSale = false;
                $scope.showSegundaPantallaPS = false;
            };

            if (prod.paymentService.Referencia != '' && prod.paymentService.Referencia) {
                $scope.ventaIdPS = (($scope.idTicketBySale[$scope.venta]) ? $scope.idTicketBySale[$scope.venta] : date.getTime());
                //var objectService = prod.paymentService;
                $rootScope.selectPS.Total = parseFloat(prod.paymentService.Monto) + parseFloat(prod.paymentService.comision);

                var functionParam = function (param) {

                    var typePayment = "1";
                    switch (String($scope.infoSale.tipoPago)) {
                        case "2":
                            typePayment = "2";
                            break;
                    }

                    var cont = {
                        transaccion: {
                            infoTransaccion: {
                                name: prod.paymentService.nombre,
                                type: prod.paymentService.type,
                                idTipoPago: typePayment,
                                idTransSwitch: generateIdTransaction(infoService.idUsuarioOrigen)
                            },
                            idUsuarioOrigen: infoService.idUsuarioOrigen,
                            aliasUsuarioOrigen: infoService.alias,
                            referencia1: prod.paymentService.Referencia,
                            referencia2: prod.paymentService.DigitoVerificador,
                            idServicio: prod.paymentService.sku,
                            subTotal: prod.paymentService.Monto,
                            comision: prod.paymentService.comision,
                            total: parseFloat(prod.paymentService.Monto) + parseFloat(prod.paymentService.comision),
                            ventaId: $scope.ventaIdPS,
                            idShopper: 0,
                            lealtadId: 0,
                            consulta: false,
                            idTransaccion: $rootScope.selectPS.folioPS,
                            bolsaTA: ($rootScope.selectPS.checkBolsaComisionTA) ? 1 : 0
                        }
                    };

                    console.log('generatePaymentPS cont ' + JSON.stringify(cont));

                    var cantidadIntentos = 12;
                    var intento = 0;
                    var requestTelepeajes = null;

                    var fSuccess = function (ContEncripter) {

                        if (requestTelepeajes == null) {
                            requestTelepeajes = {
                                "request": {
                                    "cont": ContEncripter,
                                    "param": param
                                }
                            };
                        }

                        if (intento < cantidadIntentos) {
                            intento++;
                            var tiempoEspera = 10000;//10 Segundos
                            if (intento > 1) {
                                tiempoEspera = 10000;//10 Segundos
                                console.log("Espera para enviar reintento " + tiempoEspera + "milis");
                            } else {
                                tiempoEspera = 0;
                            }
                            var successTransactionTelepeajes = function (objService) {
                                if (objService.response.error && objService.response.error != "false") {
                                    if (objService.response.idError === "-3") {//Transaccion en proceso
                                        fSuccess(ContEncripter);
                                    } else {
                                        $scope.startSale = false;
                                        failFunction("¡Error " + objService.response.idError + "! " + objService.response.msg, 5500);
                                    }
                                } else {
                                    var fSuccessD = function (registroResp) {
                                        console.log(registroResp);

                                        $scope.objectServicePaymentSelected.objectService = prod.paymentService;
                                        prod.statusPaymentService = "finished";

                                        var transaccion = JSON.parse(registroResp);
                                        $scope.responsePagoServicios = {
                                            tienda: idTienda,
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
                                            idTransaccion: transaccion.idTransaccion,
                                            leyenda: transaccion.leyenda
                                        };

                                        $("#inactivar_modalTA").addClass("hide");

                                        var saleArray = null;
                                        if ($scope.venta == 1) {
                                            saleArray = angular.copy($scope.venta1)
                                        } else if ($scope.venta == 2) {
                                            saleArray = angular.copy($scope.venta2)
                                        } else if ($scope.venta == 3) {
                                            saleArray = angular.copy($scope.venta3)
                                        }

                                        var cadena = "";
                                        for (var i = saleArray.length - 1; i >= 0; i--) {
                                            if (saleArray[i].id == prod.id) {
                                                //saleArray[i].paymentService.respService = transaccion.pago_servicios;
                                                saleArray[i].paymentService.respService = transaccion;
                                                break;
                                            }
                                        }

                                        //Actualizar saldos
                                        infoService.saldoBE = parseFloat(transaccion.saldoBolsa);
                                        infoService.saldoCO = parseFloat(transaccion.saldoBolsaTA);
                                        $rootScope.saldoBE = infoService.saldoBE;
                                        $rootScope.saldoCO = infoService.saldoCO;
                                        $scope.saldoComisiones = infoService.saldoCO;
                                        $scope.saldoBolsaE = infoService.saldoBE;

                                        if (!$rootScope.$$phase) $rootScope.$apply();

                                        var datasTest = {
                                            "saldoBE": parseFloat(transaccion.saldoBolsa),
                                            "saldoCO": parseFloat(transaccion.saldoBolsaTA)
                                        };
                                        dbSql.updateRows("tb_usuarioVM", datasTest, [], [], null);

                                        $scope.generateViewService($scope.objectServicePaymentSelected, transaccion, null, null, true);
                                        $scope.fillTicketPagoServicio(transaccion, prod);

                                    }
                                    desencriptarThread(objService.response.msg, fSuccessD, failFunction, null, null, infoService.key);
                                }
                            }
                            setTimeout(function () {
                                servicioPOSTRecargaPS(JSON.stringify(requestTelepeajes), successTransactionTelepeajes, fSuccess, 150 * 1000);
                            }, tiempoEspera);
                        } else {
                            failFunction("<strong>¡Ups!</strong> Verifique la información.", 5500);
                            console.log('Verifique la información. 2');
                        }
                    }
                    encriptarThread(JSON.stringify(cont), fSuccess, failFunction, null, "", infoService.key);
                }
                getNewParamServiceThreadLamda(failFunction, functionParam, passphrase);
            } else {
                failFunction("<strong>¡Ups!</strong> Verifique la información.", 5500);
                console.log('Verifique la información. 1');
            }
        }

        /**
         * ayuda pago de servicio
         **/
        $scope.helpServicePayment = function (SKU) {
            // modal-helpPagoServicio
            $rootScope.blockBackkeyDown = true;
            $rootScope.blockBackkeyDownAccion = 13;

            var dataModal = {
                buttonCloseModal: true,
                blockModal: true,
                title: '¡Ayuda! Pago de Servicios',
                idContent: "helpPS",
                imageFull: $scope.storeImages + "pagoServicios_appd00/" + $rootScope.selectPS.urlAyuda,
                onEventModal: 'hidden.bs.modal',
                onFunctionModal: function () {
                    $rootScope.blockBackkeyDownAccion = 8;
                }
            };

            $modalVM.notification(dataModal);
        };

        $scope.helpServicePaymentClose = function () {
            $('#modal-helpPagoServicio').modal('hide');
        }
        $rootScope.$on("CallHelpServicePaymentClose", function () {
            $scope.helpServicePaymentClose();
        });

        /*
         * Agregar un pago de servicio
         */
        $scope.agregarServicioVenta = function (objService) {
            var value = {
                // _id: objService.SKU+"_"+recarga.monto_TA,
                id: "999" + recarga.id_carrier + "1" + objService.SKU + "" + recarga.monto_TA,
                precioVenta: parseFloat(recarga.monto_TA),
                precioCompra: recarga.monto_TA,
                nombre: recarga.carrier + " $" + recarga.monto_TA,
                codigoBarras: "999" + recarga.id_carrier + "1" /*1 Es ID de Recarga*/ + ("000" + parseInt(recarga.monto_TA)).slice(-4),
                numProdExistencia: 1,
                profit: 0,
                isAgranel: false,
                carrier: recarga.carrier,
                path: "",
                carrierSale: true,
                statusCarrier: "pending"
            };
            $(".phone_bar").fadeOut();
            $(".opacity_page").fadeOut();
            $(".telcel, .movistar, .iusacel, .unefon, .virgin, .nextel").fadeOut();
            // alert(JSON.stringify(value));

            $scope.agregarProductoVenta(value, undefined, true);

        };

        $scope.agregarPlanesTelcelVenta = function (obj) {
            var event = "";
            if (obj.idTipoPlan == 1 || obj.idTipoPlan == 3) {
                event = 'Plan';
            } else if (obj.idTipoPlan == 2) {
                event = 'Datos';
            }

            var value = {
                // _id: obj.SKU+"_"+obj.Monto,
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
            $scope.closeModalCatalogTA();

            $scope.agregarProductoVenta(value, undefined, true);

        };

        $scope.valor1 = 0;
        $scope.valor2 = 0;

        // Animación de productos favoritos al carrito
        $scope.animacion = function (index) {

            var p = $('#carrito').position();
            var p2 = $('#pr' + index).position();

            var ptl = p.left - p2.left;
            var ptt = p.top - p2.top;

            $scope.valor1 = ptl;
            $scope.valor2 = ptt;


            $("#pr" + index).addClass("animacion-sales-0");
            $("#carrito").addClass('icon-carrito-animacion');
            setTimeout(function () {
                $('#pr' + index).removeClass('animacion-sales-0');
                $("#carrito").removeClass('icon-carrito-animacion');
            }, 500);
        }


        /* Prefijo con el que se va a guardar la imagen. */
        var prefix = 'imgData/';

        /**
         * Almacena las imagenes en localstorage.
         */
        $scope.cache = function (elementId, nom) {
            // console.log("Starting image localstorage.");

            // var item = prefix + nom;
            // if (!localStorage.getItem(item)) {
            // 	cacheImage = document.getElementById(elementId);
            // 	imgData = $scope.getBase64Image(cacheImage);
            // 	localStorage.setItem(item, imgData);
            // } else {
            // 	console.log("Image already exists in localstorage, image localstorage finished.")
            // }
        }

        /**
         * Genera el base64 string de la imagen.
         */
        $scope.getBase64Image = function (img) {
            var canvas = document.createElement("canvas");
            if (img != null) {
                if (img.naturalWidth != null)
                    canvas.width = img.naturalWidth;
                if (img.img.naturalHeight != null)
                    canvas.height = img.naturalHeight;

                var ctx = canvas.getContext("2d");
                ctx.drawImage(img, 0, 0);
            }

            var dataURL = canvas.toDataURL("image/png");

            return dataURL.replace(/^data:image\/(png|jpg);base64,/, "");
        }

        /**
         * Obtiene la imagen.
         * Si la imagen se encuentra en el localstorage, regresa la url del localstorage
         * Si la imagen no se encuentra en el localstorage, regresa la url de la imagen online.
         */
        $scope.getImageUrl = function (path) {
            console.log("Getting image URL.")

            var item = prefix + path;
            var url = localStorage.getItem(item);

            if (url) {
                //console.log("imagen: " + item + " existe en localstorage");
                url = "data:image/png;base64," + url;
            } else {
                console.log("imagen: " + item + " ¡no encontrada en localstorage!.");
                url = path;
            }

            return url;
        }

        $scope.efectivoCantidad = 0;
        $scope.efectivoResultado = 0;
        $scope.efectivoTotalVenta = 0;
        $scope.efectivoCambio = 0;

        $scope.clickNumero = function (n) {
            if (n == '.') {
                if ($scope.efectivoCantidad != '.') {
                    $scope.efectivoCantidad += n;
                    $scope.calcularCambio();
                }
            } else {
                $scope.efectivoCantidad += n;
                $scope.calcularCambio();
            }
        }

        $scope.retroceso = function () {
            $scope.efectivoCantidad = $scope.efectivoCantidad.substring(0, $scope.efectivoCantidad.length - 1);
            $scope.calcularCambio();
        }

        $scope.rotar = false;
        $scope.pres = false;

        // $scope.$watch('pres', function(newVal, oldVal) {
        // 	console.log(newVal, oldVal);
        // });

        $scope.$watch('venta', function (newVal, oldVal) {
            $scope.calcularCambio();
        });

        $scope.calcularCambio = function () {
            switch ($scope.venta) {
                case 1:
                    $scope.efectivoCambio = $scope.efectivoCantidad - $scope.total1;
                    break;
                case 2:
                    $scope.efectivoCambio = $scope.efectivoCantidad - $scope.total2;
                    break;
                case 3:
                    $scope.efectivoCambio = $scope.efectivoCantidad - $scope.total3;
                    break;
            }
            if ($scope.efectivoCambio < 0 || isNaN($scope.efectivoCambio)) {
                $(".totalCambio").addClass("totalNegativo").removeClass("totalPositivo");
                if (isNaN($scope.efectivoCambio)) {
                    $scope.efectivoResultado = $scope.efectivoCambio;
                } else {
                    $scope.efectivoCambio *= -1;
                    $scope.efectivoResultado = "-$" + (parseFloat($scope.efectivoCambio));
                }
            } else {
                $(".totalCambio").addClass("totalPositivo").removeClass("totalNegativo");
                $scope.efectivoResultado = "$" + (parseFloat($scope.efectivoCambio).toFixed(2));
            }
        }

        $scope.cambiarNumVenta = function (numVenta) {
            if ($scope.disableByInput) {
                return;
            }

            $scope.venta = numVenta;
            $scope.calcularCambio();
            $scope.showInLed();
        }


        $scope.$watch('efectivoCambio', function (newVal, oldVal) {
            if (newVal < 0) {
                $scope.efectivoCambio = 0;
            }
        });

        // $scope.indiceRecargas = 0;
        // $scope.indiceCantidad = 1;


        //Sumar o restar cantidad de un producto en venta
        $scope.sumaRestaCantidad = function (producto, sumar, origen) {
            setTimeout(function () {
                $scope.disableByInput = false;
                $scope.$apply();
            }, 1000);

            if (typeof origen != "undefined" && origen != null && origen == "input") {
                if (producto.numProdExistencia < 0) {
                    producto.numProdExistencia *= -1;
                }
                producto.numProdExistencia = parseInt(producto.numProdExistencia);
            }

            if (sumar) {
                //producto.numProdExistencia += 1;
                $scope.agregarProductoVenta(producto, undefined, true, origen);
            } else {
                $scope.agregarProductoVenta(producto, undefined, false, origen);
            }
        }
        //Sumar o restar cantidad de un producto granel en venta
        $scope.sumaRestaCantidadGranel = function (producto, sumar, origen) {

            setTimeout(function () {
                $scope.disableByInput = false;
                $scope.$apply();
            }, 1000);

            //console.log("producto", producto);

            var valueStockAdd = .250;

            var index = 0; //SI NO EXISTE LA UNIDAD 1, AGREGA LA UNIDAD SELECCIONADA PRIMERO
            for (var i = 0; i < (producto.infoGranel).length; i++) {
                if (producto.infoGranel[i].quantityGranel == 1) {
                    index = i;
                    break;
                }
            }
            //Accion como el cambio changeGranelValue
            $scope.valor_medida = valueStockAdd;

            //GRANEL INPUT
            if (sumar == false || (typeof origen != "undefined" && origen != null && origen == "input")) {
                if (producto.numProdExistencia < 0) {
                    producto.numProdExistencia *= -1;
                }
                producto.numProdExistencia = parseFloat(producto.numProdExistencia);
                producto.numProdExistencia -= $scope.valor_medida;
                if (sumar == false && producto.numProdExistencia > 0) {
                    producto.numProdExistencia -= $scope.valor_medida;
                }
                producto.stockDescount = producto.numProdExistencia * 1000;
                producto.precioVenta = producto.precioVentaUnidad * producto.numProdExistencia;


                producto.infoGranel[index].numProdExistencia = producto.numProdExistencia;
                producto.infoGranel[index].stockDescount = producto.numProdExistencia * 1000;
                producto.infoGranel[index].precioVenta = producto.precioVentaUnidad * producto.numProdExistencia;
            }

            $scope.valorCostoXmedida = "";
            $scope.productWithGranel = angular.copy(producto);

            var valorGramage = producto.infoGranel[index].quantityGranel;
            if (!isNaN(valorGramage) && !isNaN($scope.productWithGranel.precioVentaUnidad) && !isNaN($scope.valor_medida)) {
                //Calcular precio por deferentes tipos de granel
                $scope.valorCostoXmedida = ($scope.productWithGranel.precioVentaUnidad * $scope.valor_medida);
                //Calcular la cantidad a descontar
                var stockDescount = $scope.valor_medida * 1000;
                $scope.productInfoGranel = {
                    "precioVenta": $scope.valorCostoXmedida,
                    "stockDescount": stockDescount,
                    "numProdExistencia": $scope.valor_medida,
                    "descriptionGranel": producto.infoGranel[index].descriptionGranel,
                    "rId": producto.infoGranel[index].rId,
                    "quantityGranel": 1
                };


                if (!sumar) {
                    $scope.agregarProductoVentaGranel(true, origen);
                } else {
                    $scope.agregarProductoVentaGranel(null, origen);
                }

                // producto.numProdExistencia = producto.numProdExistencia + valueStockAdd;
                // producto.precioVenta = producto.precioVenta + (producto.precioVentaUnidad * valueStockAdd);
                // producto.infoGranel[index].precioVenta = producto.precioVenta;
                // producto.infoGranel[index].numProdExistencia = producto.infoGranel[index].numProdExistencia + valueStockAdd;
                // producto.infoGranel[index].stockDescount = producto.infoGranel[index].stockDescount + (valueStockAdd * 1000);
                // producto.descriptionGranel = producto.numProdExistencia +" "producto.infoGranel[index].descriptionGranel;
                // producto.stockDescount = producto.stockDescount + (valueStockAdd * 1000);
                // producto.precioCompra = ?;
                // producto.profit = ?;

            } else {


            }
        }
        $scope.restaCantidadGranel = function (producto, sumar, origen) {
            var valueStockAdd = .250;
            if ((producto.numProdExistencia - valueStockAdd) > 0) {
                producto.numProdExistencia -= valueStockAdd;
                $scope.sumaRestaCantidadGranel(producto, true, 'input');
                $scope.totalInput(producto);
            }
        }

        $scope.categories = [];
        $scope.subcategories = null;
        /* Controla en qué nivel de la vista se está (categorias o subcategorias)
        en la sección de categorias, cat = categoria, subcat = subcategoria. */
        //$scope.categoriesSection = "cat";

        /**
         * Obtiene todas las cetegorías.
         */
        // $scope.getCategories = function(getAll) {
        // 	if(dbSql != null){
        // 		$scope.categories = [];
        // 		var arrayColumns=["cat_id, documentType, bkt, relationalId, name, pathImagenGranel, rsc, description as descripcion, audit"];
        // 		var condition="pathImagenGranel != ''";
        // 		if(getAll)
        // 			condition = "";
        // 		var arrayData = [];
        // 		var functionSuccess= function(tx, rs) {
        //             for (var i = 0; i < rs.rows.length; i++) {
        // 				$scope.categories.push(rs.rows.item(i));
        //             }
        //    			if (!$scope.$$phase) $scope.$apply();// try{$scope.$apply();}catch(err){}
        //         };

        // 		dbSql.selectRows("Categories", arrayColumns, condition, arrayData, functionSuccess);


        // 	}

        // }

        /**
         * Obtiene todas las cetegorías.
         */
        $scope.getSubCategories = function (categoryId) {
            //console.log("Getting all categories.")

            var mockSubCategories = [{
                "name": "SUBACTEGORY 1",
                "rsc": null,
                "bkt": null,
                "id": "DVCategory_12",
                "relationalId": 12,
                "documentType": "DVCategory",
                "audit": null,
                "channels": null
            },
            {
                "name": "SUBACTEGORY 2",
                "rsc": null,
                "bkt": null,
                "id": "DVCategory_13",
                "relationalId": 13,
                "documentType": "DVCategory",
                "audit": null,
                "channels": null
            },
            {
                "name": "SUBACTEGORY 3",
                "rsc": null,
                "bkt": null,
                "id": "DVCategory_14",
                "relationalId": 14,
                "documentType": "DVCategory",
                "audit": null,
                "channels": null
            }
            ];

            /* Este caso es para que en el web se vean algunas categorias. */
            return mockSubCategories;
        }

        /**
         * Asigna al scope de categories las categorias existentes.
         */
        $scope.showCategories = function () {
            //console.log("Showing all categories.");
            //$scope.changeActiveSection("cat");
            /*$scope.categories =*/
            $scope.getCategories();
        }

        /**
         * Asigna al scope de subcategories las subcategorias existentes.
         */
        $scope.showSubcategories = function (categoryId) {
            console.log("Showing subcategories from category " + categoryId);
            /* Cambia la pantalla de subcategorías, para mostrar las subcategorías
            de la categoría seleccionada. */
            $scope.changeCategorySection("subcat");
            /* Cambia la seccion activa del teclado a categorias. */
            //$scope.changeActiveSection("cat");
            $scope.subcategories = $scope.getSubCategories(categoryId);
        }

        /**
         * Asigna al scope de productos por cat, los productos por categoría encontrados
         */
        $scope.showProductsByCategory = function (categoryId) {
            // alert("showProductsByCategory");
            /*Carga productos por categoria*/
            /*$scope.productsByCategory = */
            $scope.getProductsByCategory(categoryId);
            /* Cambia la pantalla de subcategorías, para mostrar las subcategorías
            de la categoría seleccionada. */
            $scope.changeCategorySection("subcat");
            /* Cambia la seccion activa del teclado a categorias. */
            // $scope.changeActiveSection("cat");
        }

        /**
         * Cambia el estado de las pantallas de categoria o subcategoria.
         * Si estas en la pantalla de categorias y das click a una categoría,
         * te cambia a la pantalla de subcategorías de esa categoría.
         * section = "cat" para categorías y section = "subcat" para subcategorias.
         */
        $scope.changeCategorySection = function (section) {
            $scope.categoriesSection = section;
        }

        /**
         * Cambia la seccion activa del teclado (TA o Categorias)
         * para poder usar el boton de "<-" cuando seleccionas una catgoría
         * o un carrier de TA.
         * Dependiendo de la seccion, se muestra el boton de "<-" en el teclado.
         * en la vista sales.html, por ejemplo: ng-if="activeSection == 'ta'"
         * muestra el botón de regreso de TA.
         * activeSection = 'ta' para tiempo aire
         * activeSection == 'cat' para categorias.
         */
        $scope.changeActiveSection = function (section) {
            if ($scope.disableByInput) {
                return;
            }

            //console.log("changeActiveSection", section);

            $scope.activeSection = section;
            if (!$scope.$$phase) $scope.$apply(); // try{$scope.$apply();}catch(err){}
            if (section != "granel") {
                $(".catego1d, .icon2d").css("color", "#FF6B0B");
                $(".cont_boton2d").css("background-color", "#fff");
            }
        }
        $rootScope.$on("rootChangeActiveSection", function (event, section) {
            //console.log("rootChangeActiveSection");
            // $(".catego1d, .icon2d").css("color", "#fff");
            //       $(".cont_boton2d").css("background-color", "#FF6B0B");
            $scope.changeActiveSection(section);
        });

        // alert("location =>"+$rootScope.direccion+"<=");
        $scope.distribuidor = {};
        $scope.selec_distributor = [];


        $scope.resetDistribudor = function () {
            $scope.distribuidor = {};
            $scope.$apply();
        };


        $scope.distribudor_select = function () {

            if (dbSql != null) {

                $scope.selec_distributor = [];
                var arrayColumns = ["*"];
                var condition = "";
                var arrayData = [];

                var functionSuccess = function (tx, rs) {

                    for (var i = 0; i < rs.rows.length; i++) {

                        $scope.selec_distributor.push(rs.rows.item(i));

                        $("#modal-distributdor").modal('hide');
                        $scope.resetDistribudor();


                    }
                    if (!$scope.$$phase) $scope.$apply();

                    //console.log("rs",rs);
                    //console.log("selec_distributor",$scope.selec_distributor);

                }
                dbSql.selectRows("tb_distribuidor_externo", arrayColumns, condition, arrayData, functionSuccess);
            }
        };

        $scope.distribudor_select();


        //agregar un nuevo distribudor
        $scope.Add_distributor = function () {
            if ($scope.distribuidor.nombre !== "" && $scope.distribuidor.nombre !== null) {
                var existeDistribuidor = $scope.selec_distribuidores.map(function (distribuidor) { return distribuidor.nombre; }).indexOf($scope.distribuidor.nombre);
                if (existeDistribuidor !== -1) {
                    $scope.messageShow("El nombre del Distribuidor ya existe.");
                } else {
                    var insertDistribuidorFB = function (newKey) {
                        firebase.database().ref("Tiendas/" + idTienda + "/proveedores/" + newKey).set({ nombre: $scope.distribuidor.nombre }, function (error) {
                            if (error) {
                                console.log("Error al subir Distribuidor a Firebase.");
                            } else {
                                var querySuccess = function () {
                                    console.log("Se subio Distribuidor a Firebase.");
                                };
                                dbSql.makeInDB("UPDATE tb_distribuidores_externos SET enviado = 1 WHERE id='" + newKey + "';", [], querySuccess);
                            }
                        });
                        var selec_distribuidores = {
                            'id': newKey,
                            'nombre': $scope.distribuidor.nombre
                        };
                        $scope.selec_distribuidores.push(selec_distribuidores);
                        $scope.distribuidor.nombre = "";
                        $scope.modal_distribudorclose();
                        if (!$scope.$$phase) $scope.$apply();
                        $scope.messageShow("Se agrego distribuidor.");
                    };
                    var newKey = firebase.database().ref("Tiendas/" + idTienda).child('proveedores').push().key;
                    dbSql.makeInDB("INSERT INTO tb_distribuidores_externos (id,nombre,enviado) values ('" + newKey + "','" + $scope.distribuidor.nombre + "',0);", [], insertDistribuidorFB(newKey));
                }
            } else {
                alert("Error no se puedo agregar un distribuidor!");
            }
        };

        $scope.modal_distribudor = function () {
            $("#modal-distributdor").modal('show');
        }

        $scope.modal_distribudorclose = function () {
            $("#modal-distributdor").modal('hide');
        }
        // $scope.showCategories();

        $rootScope.loading();



        function doTDCOperation(tdcData, amount) {

            var com = 0;
            var subTotal = 0;
            var tot = 0;

            if (amount < 37) {
                com = 1.5;
            } else if (amount > 37) {
                com = amount * .05;
            }


            subTotal = amount;
            tot = subTotal + com;
            // 5256781081862190=210420100000016
            var tdcNumber = tdcData.split("=")[0];
            var tdcExtras = tdcData.split("=")[1];
            var month = "";
            var day = "";
            for (var i = 0; i < 2; i++) {
                day = day + tdcExtras[i];
            }

            for (var i = 2; i < 4; i++) {
                month = month + tdcExtras[i];
            }

            var TransaccionBody = {};
            var Transaccion = {};
            var InfoTransaccion = {};
            InfoTransaccion.name = "";
            InfoTransaccion.type = "AKI";
            InfoTransaccion.idTipoPago = "2";
            InfoTransaccion.idTransSwitch = generateIdTransaction(infoService.idUsuarioOrigen);

            TransaccionBody.InfoTransaccion = InfoTransaccion;
            TransaccionBody.versionComisiones = versionComisiones;
            TransaccionBody.idUsuarioOrigen = infoService.idUsuarioOrigen;
            TransaccionBody.aliasUsuarioOrigen = infoService.alias;
            TransaccionBody.operacionLimiteDiario = "";
            TransaccionBody.TransType = "Auth";
            TransaccionBody.Number = tdcNumber;
            TransaccionBody.Expires = month + "/" + day;
            TransaccionBody.CVV = "";
            TransaccionBody.subTotal = subTotal.toFixed(2);
            TransaccionBody.Comision = com.toFixed(2);
            TransaccionBody.Total = tot.toFixed(2);
            TransaccionBody.idTransSwitchToCancel = generateIdTransaction(infoService.idUsuarioOrigen);
            TransaccionBody.track2 = tdcData;
            TransaccionBody.idShopper = "0";
            TransaccionBody.lealtadId = "0"
            TransaccionBody.ventaId = "0";

            Transaccion.Transaccion = TransaccionBody;
            var transaccionJson = JSON.stringify(Transaccion);
            clearTimeout(timeoutTDC);
            sendTDCRequest(transaccionJson);

        }



        function doTDCOperatioCancel() {

        }




        function sendTDCRequest(content) {

            var successParam = function (param) {
                var successCont = function (content) {
                    //console.log("parammsssss", param);
                    //console.log("content", content);

                    var request = {
                        "request": {
                            param: param,
                            cont: content,
                            '@xmlns': 'http://xml.netbeans.org/schema/genericEntranceSchema'
                        }
                    };

                    //console.log("el requesrt", request);
                    $.ajax({
                        url: urlGenericEntrance,
                        data: "request=" + JSON.stringify(request),
                        type: "POST",
                        method: "POST",
                        //   contentType: "application/json",
                        //   headers: {
                        //       Accept: "application/json"
                        //   },
                        crossDomain: true,
                    }).done(function (dataStr) {
                        var fDesencriptar = function (msgStr) {
                            msg = JSON.parse(msgStr);

                            var approved = msg.Transaccion.Approved
                            if (approved) {
                                $('#mensajesTDCProcess').text("Transaccion: " + msg.Transaccion.Mensaje);
                                objTDC = msg.Transaccion;
                                isTDC = true;
                                closeSaleTDC();


                            } else {
                                var verCom = versionComisiones * 1;
                                var verComServ = msg.Transaccion.versionComisiones * 1;
                                if (verCom < verComServ) {
                                    versionComisiones = msg.Transaccion.versionComisiones * 1;
                                    $('#mensajesTDCProcess').text("Transaccion: reintente ");
                                    datasTest = {
                                        versionComisiones: versionComisiones
                                    };
                                    var fchangeVersion = function () {
                                        //console.log("SECCESS cambio de version");
                                    }
                                    dbSql.updateRows("VersionInformation", datasTest, [], [], fchangeVersion);

                                } else {
                                    //console.log("otro errorFunction v ",versionComisiones);
                                    $('#mensajesTDCProcess').text("Transaccion: Error " + msg.Transaccion.Mensaje);

                                }

                                // $('#mensajesTDCProcess').text("Transaccion: Error "+msg.Transaccion.Mensaje);
                                //  $('#mensajesPagoTDC').text("Transaccion: "+msg.Transaccion.Mensaje);

                            }

                        };
                        var x2js = new X2JS();
                        var objService = JSON.parse(x2js.xml_str2json(new XMLSerializer().serializeToString(dataStr)).response);
                        desencriptarThread(objService.response.msg, fDesencriptar, errorFunction, null, null, infoService.key);

                    });
                };
                encriptarThread(content, successCont, errorFunction, null, null, infoService.key);
                //		encriptarThread(content,successCont, errorFunction);
            };
            getNewParamServiceThread(errorFunction, successParam, keytransactionMovile);



        }



        var errorFunction = function (error) {
            //console.log(error);
        };

        function closeSaleTDC() {
            $scope.tipoCierre = 3;

            if (!$scope.startSale) {
                $scope.startSale = true;
                setTimeout(function () {
                    if ($scope.startSale == true) $scope.startSale = false;
                }, 3000);
                $scope.infoSale.showCambio = true;
                if ($scope.validateProductsOnTicket()) {
                    if (($scope.venta == 1 && $scope.total1 > 0) ||
                        ($scope.venta == 2 && $scope.total2 > 0) ||
                        ($scope.venta == 3 && $scope.total3 > 0)) {
                        var pago = 0;
                        if ($scope.venta == 1)
                            pago = $scope.total1;
                        else if ($scope.venta == 2)
                            pago = $scope.total2;
                        else if ($scope.venta == 3)
                            pago = $scope.total3;
                        $scope.createTicket("2", 0, pago);
                    }
                }
                setTimeout(function () {
                    $('#alertModal').modal('hide');
                }, 3000);
            }
        }

        $scope.cambiarVentaExistencia = function () {
            if ($scope.disableByInput) {
                return;
            }

            $http.post('index.html', {
                action: "existenciaCero"
            }).success(function () {
                $scope.cambiarNumVenta(3);
                $scope.changeActiveSection('libV');
                $scope.getStockZero();
            });
        }

        /**
         * TODO: Consulta todos los productos de inventario con existencia 0
         */
        $scope.getStockZero = function () {
            $scope.stockZero = [];

            if (dbSql != null) {

                var functionSuccess = function (tx, rs) {
                    //console.log("stockZero rs=>", rs);
                    for (var i = 0; i < rs.rows.length; i++) {
                        $scope.stockZero.push(rs.rows.item(i));
                    }

                    if (!$scope.$$phase) $scope.$apply();

                };

                //AND isAgranel='false'
                dbSql.selectRows("tb_inventario", ["*"], "productoEnCero!='true' OR numProdExistencia=0  limit 99", [], functionSuccess);
            }
        }


        /**
         * TODO: Actualiza la existencia de los productos con existencia 0
         */
        $scope.actualizarExistenciaCero = function (producto) {
            //console.log("actualizarExistenciaCero", producto.numProdExistencia);
            if (dbSql != null) {
                if (producto.numProdExistencia > 0) {
                    if (producto.isAgranel == 'true') {
                        producto.numProdExistencia = producto.numProdExistencia * 1000;
                    }
                    var datasTest = {
                        "productoEnCero": "true",
                        "numProdExistencia": producto.numProdExistencia
                    };

                    var arrayCondition = ["id = ?"];
                    var arrayDataCondition = [producto.id];
                    var functionSuccess = function (tx, rs) {
                        //console.log("=>", "update success");
                        factoryDownload.service5();
                        $scope.getObjectProductInventoryToEditSinc(datasTest, producto.id, true, producto.numProdExistencia);
                    };

                    dbSql.updateRows("tb_inventario", datasTest, arrayCondition, arrayDataCondition, functionSuccess);

                } else {
                    //console.log("actualizarExistenciaCero", "El numero de productos es cero");
                }
            } else {
                //console.log("actualizarExistenciaCero", "dbSql null");
            }
        }
        $scope.hideDivExistCero = function (indexDiv) {
            $(".listExistCero #" + indexDiv).hide();
        }

        /*
         * TODO: suma el numero de piezas para agregar existencia
         */
        $scope.sumaRestaCantidadExistencia = function (producto, sumar) {
            //console.log("sumaRestaCantidadExistencia", producto);
            if (producto != null) {
                if (sumar) {
                    if (producto.isAgranel == 'true') {
                        producto.numProdExistencia = producto.numProdExistencia + 0.250;
                    } else {
                        producto.numProdExistencia = producto.numProdExistencia + 1;
                    }

                } else {
                    if (producto.isAgranel == 'true') {
                        producto.numProdExistencia = producto.numProdExistencia - 0.250;
                        if (producto.numProdExistencia < 0) {
                            producto.numProdExistencia = 0;
                        }
                    } else {
                        producto.numProdExistencia = producto.numProdExistencia - 1;
                        if (producto.numProdExistencia < 0) {
                            producto.numProdExistencia = 0;
                        }
                    }
                }

                for (var i = 0, leng = $scope.stockZero.length; i < leng; i++) {
                    console.log("sumaRestaCantidadExistencia", $scope.stockZero[i]);
                }

            }
        }

        $scope.cleanClient = function () {
            $scope.objectClient = [];
            $scope.hideModalNewClient();
        };

        /*Funconalidad de venta fiada*/
        $scope.modalNuevoCliente = function () {
            $rootScope.getNextClientId();
            $('#alertModalNewClient').modal('show');
            $('#alertModalNewClient').on("shown.bs.modal", function () {
                //Carga de calendario
                $('.datepicker').datepicker({
                    autoclose: true,
                    disableTouchKeyboard: true,
                    language: "es",
                    format: 'dd/mm/yyyy',
                    setDate: $scope.objectClient.fecha_nacimiento
                });
                $("#fechaNacimiento").val(new Date($scope.objectClient.fecha_nacimiento));
            })
        };

        $scope.hideModalNewClient = function () {
            $('#alertModalNewClient').modal('hide');
        };

        $scope.setFocusBuscarClientes = function () {
            respSearchClienteShow = false;
            document.getElementById("txtBuscarClientes").focus();
        }

        $scope.buscarClientes = function () {
            var textSearch = String($scope.textSearchCliente).replace(" ", "%");
            if (textSearch.length == 0) {
                $scope.objSearchClientesResult = $scope.clientes;
            }
            textSearch = textSearch.toLowerCase();
            //console.log("buscandoClientes!",textSearch);
            $scope.msgRespSearchCliente = "Buscando clientes...";
            $scope.objSearchClientesResult = [];
            if (!$scope.$$phase) $scope.$apply();
            var result = $.grep($scope.clientes, function (e) {
                return (e.nombre.toLowerCase().indexOf(textSearch) != -1);
            });

            if (result.length == 0) {
                $scope.msgRespSearchCliente = "No se han encontrado coincidencias";
            } else {
                $scope.respSearchClienteShow = true;
                for (var i = 0; i < result.length; i++) {
                    console.log("objSearchClientesResult i", result[i]);

                    if (typeof result[i].nombre == "undefined" || result[i].nombre == "") {
                        result[i].nombre = result[i].alias;
                    }
                    if (typeof result[i].apPaterno == "undefined" || result[i].apPaterno == "undefined") {
                        result[i].apPaterno = "";
                    }

                    $scope.objSearchClientesResult.push(result[i]);
                }
                $scope.msgRespSearchCliente = "";
            }

            $rootScope.getScrollHeightCliente();
        };

        $scope.seleccionarCliente = function (clienteSeleccionado) {
            document.activeElement.blur();
            $scope.objSearchClientesResult = [];
            //console.log(clienteSeleccionado);
            $scope.clienteSeleccionado = clienteSeleccionado;
            $scope.textSearchCliente = clienteSeleccionado.nombre;
            $scope.msgRespSearchCliente = "";
            $scope.respSearchClienteShow = false;
            if (!$scope.$$phase) $scope.$apply();
        };

        $rootScope.seleccionarClientes = function () {
            dbSql.makeInDB("SELECT * FROM tb_clientes WHERE estatus=1 ORDER BY nombre ASC;", null, asignarClientes);
        };

        $scope.iniciarFiados = function () {
            $scope.limpiarFiados();
            $rootScope.seleccionarClientes();
        };

        var asignarClientes = function (tx, rs) {
            $scope.clientes = rs.rows;
            if ($scope.clienteNuevo != null) {
                $scope.seleccionarCliente($scope.clienteNuevo);
            }
        };

        $scope.cerrarVentaFiada = function () {
            if (!$scope.fechaSeleccionadaCorrecta) {
                alert("Fecha incorrecta, por favor elige otra fecha");
                return;
            }
            if ($scope.clienteSeleccionado == null) {
                alert("No has seleccionado ningún cliente");
                return;
            }
            var pago = 0;
            if ($scope.venta == 1)
                pago = $scope.total1;
            else if ($scope.venta == 2)
                pago = $scope.total2;
            else if ($scope.venta == 3)
                pago = $scope.total3;


            $scope.comprobante = {};

            if ($scope.clienteSeleccionado && $scope.clienteSeleccionado.telefonoUno) {
                $scope.comprobante.telefonoEnvio = $scope.clienteSeleccionado.telefonoUno;
            } else {
                $scope.comprobante.telefonoEnvio = "";
            }
            if ($scope.clienteSeleccionado && $scope.clienteSeleccionado.email) {
                $scope.comprobante.correoEnvio = $scope.clienteSeleccionado.email;
            } else {
                $scope.comprobante.correoEnvio = "";
            }

            $scope.modalFiadoClose();
            $rootScope.blockBackkeyDown = false;
            $scope.createTicket("Fiado", 0, pago);
        };

        $scope.limpiarFiados = function () {
            $scope.clienteSeleccionado = null;
            $scope.clienteNuevo = null;
            $scope.textSearchCliente = "";
            $scope.respSearchClienteShow = false;
            $scope.msgRespSearchCliente = "";
            $scope.objSearchClientesResult = [];
            $scope.fechaPromesaSeleccionada = "";
            $scope.fechaSeleccionadaCorrecta = false;
            $scope.fechaPromesaObject = {};
            $scope.objectClient = {};
        };

        $scope.validarFechaSeleccionada = function () {
            var fechaHoy = new Date();
            var fechaPromesa = $scope.fechaPromesaSeleccionada.split("/");
            var fechaPromesaFormateada = new Date(fechaPromesa[1] + '-' + fechaPromesa[0] + '-' + fechaPromesa[2]);
            if (fechaHoy == fechaPromesaFormateada) {
                $scope.fechaSeleccionadaCorrecta = true;
            } else if (fechaPromesaFormateada > fechaHoy) {
                $scope.fechaSeleccionadaCorrecta = true;
            } else {
                $scope.fechaSeleccionadaCorrecta = false;
                $scope.fechaPromesaSeleccionada = "";
                alert("Fecha incorrecta, por favor elige otra fecha");
            }
        };

        var successInsert = function () {
            //console.log("sales_controller", "cliente insertado correctamente");

            var lealtad = false;
            if ($scope.clienteNuevo.lealtad == 1) {
                lealtad = true;
            }

            var clienteFB = {
                alias: $scope.clienteNuevo.alias,
                ap_materno: $scope.clienteNuevo.apMaterno,
                ap_paterno: $scope.clienteNuevo.apPaterno,
                credito: $scope.clienteNuevo.credito,
                email: $scope.clienteNuevo.email,
                id_shopper: $scope.clienteNuevo.idShopper,
                lealtad: $scope.clienteNuevo.lealtad,
                nombre: $scope.clienteNuevo.nombre,
                telefonoUno: $scope.clienteNuevo.telefonoUno,
                ultimoPago: $scope.clienteNuevo.ultimoPago,
                sexo: $scope.clienteNuevo.sexo,
                estatus: 1, //1= activo,
                fecha_alta_lealtad: $scope.clienteNuevo.fechaAltaLealtad,
                fecha_nacimiento: $scope.clienteNuevo.fecha_nacimiento,
                direccion: $scope.clienteNuevo.direccion,
                total: $scope.clienteNuevo.total

            };

            $scope.objectClient = [];
            $('#alertModalNewClient').modal('hide');
            alert("Cliente agregado exitosamente");
            //$scope.exitoShow("Cliente agregado exitosamente");
            $rootScope.seleccionarClientes();
            $rootScope.subirDatos(clienteFB, "clientes", $scope.clienteNuevo.idCliente);
        }

        /*
         * TODO: Agrega cliente nuevo del modal al autoomplete y al arreglo de clientes
         */
        $scope.insertNewClient = function () {

            if (dbSql != null) {
                $scope.objectClient.idCliente = $rootScope.nextClientId;
                $scope.objectClient.telefonoUnoTemp = "" + $scope.objectClient.telefonoUno;
                if ($scope.objectClient.sexo == 'Femenino') {
                    $scope.objectClient.sexo = 2;
                } else if ($scope.objectClient.sexo == 'Masculino') {
                    $scope.objectClient.sexo = 1;
                }
                if ($scope.objectClient.fecha_nacimiento != null && $scope.objectClient.fecha_nacimiento != "" && $scope.objectClient.fecha_nacimiento != undefined) {
                    var fechaNac = $scope.objectClient.fecha_nacimiento.split('/');
                    $scope.objectClient.fecha_nacimiento = $scope.formatDate(new Date(fechaNac[1] + '/' + fechaNac[0] + '/' + fechaNac[2]), "yyyy-mm-dd");
                } else {
                    $scope.objectClient.fecha_nacimiento = "";
                }
                //console.log("sales_controller", $scope.objectClient);
                var isOk = $rootScope.validateClient($scope.objectClient);
                if (isOk == 0) {
                    $scope.clienteNuevo = {
                        idCliente: $scope.objectClient.idCliente,
                        nombre: $scope.objectClient.nombre != "" ? $scope.objectClient.nombre : "",
                        apPaterno: $scope.objectClient.apPaterno != "" ? $scope.objectClient.apPaterno : "",
                        apMaterno: $scope.objectClient.apMaterno != "" ? $scope.objectClient.apMaterno != undefined ? $scope.objectClient.apMaterno : "" : "",
                        alias: $scope.objectClient.alias != "" ? $scope.objectClient.alias != undefined ? $scope.objectClient.alias : "" : "",
                        estatus: 1,
                        email: $scope.objectClient.email != "" ? $scope.objectClient.email != undefined ? $scope.objectClient.email : "" : "",
                        credito: $scope.objectClient.credito != "" ? $scope.objectClient.credito != undefined ? $scope.objectClient.credito : 0 : 0,
                        ultimoPago: "",
                        lealtad: false,
                        idShopper: 0,
                        sexo: $scope.objectClient.sexo == 1 ? "Masculino" : "Femenino",
                        fechaAltaLealtad: "",
                        telefonoUno: $scope.objectClient.telefonoUno != "" ? "" + $scope.objectClient.telefonoUno + "" : "",
                        fecha_nacimiento: $scope.objectClient.fecha_nacimiento != "" ? $scope.objectClient.fecha_nacimiento != undefined ? $scope.objectClient.fecha_nacimiento : "" : "",
                        direccion: $scope.objectClient.direccion != "" ? $scope.objectClient.direccion != undefined ? $scope.objectClient.direccion : "" : "",
                        total: 0
                    };





                    //TODO aqui agregar cliente a fb
                    dbSql.insertRow("tb_clientes", $scope.clienteNuevo, successInsert);

                } else {
                    $scope.objectClient.fecha_nacimiento = "";
                    $scope.showErrorMessage(isOk);
                }

            } else {
                //console.log("sales_controller", "insertNewClient|dbSql null");
            }
        };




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
        /*Funcinalidad de venta fiada fin*/

        //Metodo que se dispara al escanear un producto
        $rootScope.buscarProductoEscaneado = function (codigoDeBarras) {
            $scope.processCode(codigoDeBarras, true);
        };

        //Metodos Evio de Comprobante
        $scope.enviarComprobanteServicios = function () {
            $scope.viewContentEnvio = true;
            $scope.viewContentEnvioPS = true;
            $scope.viewEnvioCorreo = true;
            $scope.viewEnvioTelefono = false;
            $scope.comprobante.correoEnvio = "";
            $scope.comprobante.telefonoEnvio = "";
        }

        $scope.cancelarComprobanteServicios = function () {
            $scope.viewContentEnvio = true;
            $scope.viewContentEnvioPS = false;
            $scope.viewEnvioCorreo = true;
            $scope.viewEnvioTelefono = false;
        }

        $scope.changeEnvioCorreo = function () {
            $scope.viewEnvioCorreo = true;
            $scope.viewEnvioTelefono = false;
            // $scope.comprobante.telefonoEnvio = "";
            // $scope.comprobante.correoEnvio = "";
            // $scope.comprobanteServicio.telefonoEnvio = "";
            // $scope.comprobanteServicio.correoEnvio = "";

        }
        $scope.changeEnvioTelefono = function () {
            $scope.viewEnvioCorreo = false;
            $scope.viewEnvioTelefono = true;
            // $scope.comprobante.telefonoEnvio = "";
            // $scope.comprobante.correoEnvio = "";
            // $scope.comprobanteServicio.telefonoEnvio = "";
            // $scope.comprobanteServicio.correoEnvio = "";
        }

        $scope.arrayComprobanteServicio = [];
        $scope.generarComprobanteServicio = function () {
            $scope.arrayComprobanteServicio.push($scope.dataEnvio);
        }

        $scope.envioComprobanteServicio = function () {
            var tipoServicio = 0;
            var referencia = "";
            var claveFormato = "";
            if ($scope.viewEnvioCorreo) {
                tipoServicio = 1;
                referencia = $scope.comprobanteServicio.correoEnvio;
                claveFormato = 'ServiciosEPP';

                //GUARDA CORREO NUEVO EN TABLA AUTOCOMPLETE
                if (dbSql != null) {

                    var queryEmailSuccess = function (tx, rs) {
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

                    var queryPhoneSuccess = function (tx, rs) {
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
            //console.log("Objeto Envio:", obj);
            var newKeyServicios = firebase.database().ref("envioMensajeria").push().key;
            firebase.database().ref("envioMensajeria/" + newKeyServicios).set(obj);
            $scope.comprobanteServicio.telefonoEnvio = "";
            $scope.comprobanteServicio.correoEnvio = "";
        }

        $scope.envioComprobanteQPay = function (data, correoQPay) {
            var obj = {

                'tipoEnvio': 1,
                'modulo': 'Ventas VM TC',
                'fechaEnvio': $scope.formatDate(new Date(), "yyyy-mm-dd hh:mm:ss"),
                'status': 1,
                'info': JSON.stringify(data),
                'claveFormato': data.aid !== "" ? 'QpayEP' : 'QPAYEPBanda',
                'referencia': correoQPay,
                'idTienda': String(idTienda),
                'movilId': infoService.idUsuarioOrigen,
            };
            //console.log("Objeto Envio QPay:", obj);
            var newKeyServicios = firebase.database().ref("envioMensajeria").push().key;
            firebase.database().ref("envioMensajeria/" + newKeyServicios).set(obj);
        }

        $scope.dataTicketTPV = {};
        $scope.generaComprobanteCompra = function () {
            var fechaHora = $scope.ventaImprimir.fecha.split(" ");
            var hora = fechaHora[1].split(".")[0];
            var subtotalIVA = 0;
            var listaProducto = [];
            //console.log("Datos Producto Ticket", $scope.ventaParaImprimir);
            for (var i = 0; i < $scope.ventaParaImprimir.length; i++) {
                var precioVentaTicket = parseFloat(($scope.ventaParaImprimir[i].isAgranel) ? $scope.ventaParaImprimir[i].precioVentaUnidad : $scope.ventaParaImprimir[i].precioVenta);
                var importe = (precioVentaTicket * $scope.ventaParaImprimir[i].numProdExistencia);
                subtotalIVA += importe;
                var existeProductoList = false;
                $.each(listaProducto, function (index, value) {
                    if (!$scope.ventaParaImprimir[i].carrierSale && !$scope.ventaParaImprimir[i].paymentServiceSale && !$scope.ventaParaImprimir[i].electronicCardsSale) {
                        if (value.id_prod == $scope.ventaParaImprimir[i].id && value.precioUnitario == precioVentaTicket.toFixed(2)) {
                            existeProductoList = true;
                            value.cantidad += parseFloat($scope.ventaParaImprimir[i].numProdExistencia);
                            value.importe += parseFloat(importe);
                        }
                    }
                });

                if (!existeProductoList) {
                    var productoTicket = {
                        "id_prod": (($scope.ventaParaImprimir[i].carrierSale) ? (-1) : (($scope.ventaParaImprimir[i].paymentServiceSale) ? (-2) : (($scope.ventaParaImprimir[i].electronicCardsSale) ? (-3) : $scope.ventaParaImprimir[i].id))),
                        "importe": importe,
                        "unidad": ($scope.ventaParaImprimir[i].isAgranel) ? (($scope.ventaParaImprimir[i].descriptionGranel.split(" ").length > 1) ? $scope.ventaParaImprimir[i].descriptionGranel.split(" ")[1] : "PZA") : "PZA",
                        "precioUnitario": precioVentaTicket.toFixed(2),
                        "cantidad": $scope.ventaParaImprimir[i].numProdExistencia,
                        "descripcion": $scope.ventaParaImprimir[i].nombre
                    }
                    listaProducto.push(productoTicket);
                }
            }
            var totalDescuento = 0;
            $.each($scope.ofertas, function (index, value) {
                // var descuentoTicket = {
                // "descripcion":value.offerDescription,
                // "total":value.totalDiscount
                // };
                // listaDescuentos.push(descuentoTicket);
                totalDescuento += parseFloat(value.totalDiscount);
            });
            var subTotalFin = subtotalIVA;
            $scope.dataTicketTPV.subtotal = parseFloat(subTotalFin);
            subTotalFin = subTotalFin - totalDescuento;
            var subtotal = subTotalFin / 1.16;
            subtotal = parseFloat(subtotal.toFixed(2));
            var iva = subTotalFin - subtotal;
            var usuarioTicket = (infoService.usuarioCajero) ? infoService.usuarioCajero : "Administrador";
            // listaDescuentos = [];
            clienteVenta = "";
            esFiado = "none";
            if ($scope.ticketVenta.tipoPago === "Fiado") {
                clienteVenta = ($scope.clienteSeleccionado) ? $scope.clienteSeleccionado : "";
                esFiado = "true";
            }
            var dataTicket = {
                "tienda": $scope.nombreMacario,
                "folioVenta": $scope.ventaImprimir.id,
                "fecha": fechaHora[0],
                "hora": hora,
                "subtotal": subtotal,
                "iva": parseFloat(iva.toFixed(2)),
                "total": (parseFloat(subTotalFin)).toFixed(2),
                "pieCorreo": "Gracias por su compra&lt;br&gt;",
                "tipoDePago": $scope.ticketVenta.tipoPago,
                "vendedor": usuarioTicket,
                "productos": listaProducto,
                "descuento": parseFloat(totalDescuento.toFixed(2)),
                "esFiado": esFiado,
                "cliente": (clienteVenta) ? clienteVenta.nombre + " " + clienteVenta.apPaterno + " " + clienteVenta.apMaterno : ""
            };
            //console.log("DataTicket", dataTicket);
            $scope.dataEnvioComprovante = dataTicket;
        }

        $scope.enviarComprobanteCompra = function () {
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
            }//TERMINA ENVIO DE TELEFONO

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

            var newKeyTicket = firebase.database().ref("envioMensajeria").push().key;
            firebase.database().ref("envioMensajeria/" + newKeyTicket).set(obj);

            //Refresca la informacion de suscripcion
            $rootScope.getSubscription();
            if (infoService && infoService.suscripcion && !infoService.suscripcion.esVigente) {
                $location.path("/suscripcion_vigencia");
            }

            $scope.limpiarEnvioServicios();
            $scope.comprobante.telefonoEnvio = "";
            $scope.comprobante.correoEnvio = "";
            //$scope.exitoShow("En un momento enviaremos un comprobante de pago");
        }

        $scope.limpiarEnvioServicios = function () {
            $scope.viewContentEnvio = true;
            $scope.viewContentEnvioPS = true;
            $scope.viewEnvioCorreo = false;
            $scope.viewEnvioTelefono = true;
        }

        $scope.limpiarReenvioComprobante = function () {
            $scope.arrayComprobanteServicio = [];
            $scope.dataEnvioQpay = null;
            $scope.arrayReenvio = [];
            $scope.dataTicketTPV = {};
        }

        $scope.validarDatosComprobante = function () {
            var validaEnvio = true;
            if ($scope.viewContentEnvio) {

                if ($scope.viewEnvioCorreo && $scope.comprobante.correoEnvio == "") {
                    //console.log("entro correo vacio");
                    validaEnvio = false;
                }
                if ($scope.viewEnvioCorreo && !$rootScope.validateEmail($scope.comprobante.correoEnvio)) {
                    //console.log("entro valida correo");
                    validaEnvio = false;
                }
                if ($scope.viewEnvioTelefono && String($scope.comprobante.telefonoEnvio) == "") {
                    //console.log("entro telefono vacio");
                    validaEnvio = false;
                }
                if ($scope.viewEnvioTelefono && $rootScope.numberValidate($scope.comprobante.telefonoEnvio, true, true)) {
                    //console.log("entro validador numero");
                    validaEnvio = false;
                }
                if ($scope.viewEnvioTelefono && String($scope.comprobante.telefonoEnvio).length != 10) {
                    //console.log("entro tamaño telefono");
                    validaEnvio = false;
                }
            }
            if ($rootScope.networkStatusConnection) {
                if (validaEnvio) {
                    $('#modal-comprobante').modal('hide');
                    $scope.enviarComprobanteCompra();
                } else {
                    $rootScope.warningMessage("<br> Ingrese sus datos de envio correctamente.");
                }
            } else {
                $scope.messageShow(" <strong>¡Ups! </strong> No fue posible enviar el ticket, por qué no cuentas con internet.", 4500);
            }
        };

        /**
        * implementacion para enviar evento fabric.
        */
        $scope.closeModalComprobante = function () {
            //Refresca la informacion de suscripcion
            $rootScope.getSubscription();
            if (infoService && infoService.suscripcion && !infoService.suscripcion.esVigente) {
                $location.path("/suscripcion_vigencia");
            }

            $('#modal-comprobante').modal('hide');
        };

        $scope.refreshListSales = function (mapProd) {
            if ($scope.venta == 1) {
                for (var i = 0; i < $scope.venta2.length; i++) {
                    if ($scope.venta2[i].id == mapProd["id"]) {
                        $scope.venta2[i].totalExistencia = mapProd['numProdExistencia'];
                    }
                }

            } else {
                for (var i = 0; i < $scope.venta1.length; i++) {
                    if ($scope.venta1[i].id == mapProd["id"]) {
                        $scope.venta1[i].totalExistencia = mapProd['numProdExistencia'];
                    }
                }
            }
            $scope.$apply();
        };

        function checkProdStructure(object) {
            var prodStucture = ["aplicarDescuento", "aplicarPrecioOferta", "cantidad", "cantidadProd", "codigoBarras",
                "descuento", "existenciaMinima", "existenciaOptima", "favorito", "forzarPrecio", "fraudeId", "hasOffer",
                "id", "idFabricante", "idSubcategoria", "idUnidadDeMedida", "isAgranel", "isMultiprod", "newSalePrice",
                "nombre", "numOffer", "numProdExistencia", "path", "precioCompra", "precioOferta", "precioVenta", "rotacion",
                "sobrantes", "rotation", "profit", "totalExistencia"
            ];
            for (var i = 0; i < object.length; i++) {
                var validator = JSON.parse(JSON.stringify(object[i]));
                var keys = Object.keys(validator);
                for (var j = 0; j < prodStucture.length; j++) {
                    if (keys.indexOf(prodStucture[j]) === -1) {
                        return false;
                    } else {
                        if (i + 1 == object.length && j + 1 == prodStucture.length) {
                            return true;
                        }
                    }
                }
            }
        }

        /** AUTOCOMPLETE */
        $scope.getEmailFromDb = function (searchText) {
            $scope.emailsFromDB = [];
            //console.log("AUTOCOMPLETE EMAIL", "ENTRO");
            if (dbSql != null) {

                var queryEmailSuccess = function (tx, rs) {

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
            //console.log("AUTOCOMPLETE PHONE", "ENTRO");
            if (dbSql != null) {

                var queryPhoneSuccess = function (tx, rs) {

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
            $scope.dataTicketTPV.total = $scope.ticketVenta.total;
            $scope.dataTicketTPV.efectivo = $scope.ticketVenta.efectivo;
            $scope.dataTicketTPV.cambio = $scope.ticketVenta.cambio;
            $scope.dataTicketTPV.clienteFiado = ($scope.clienteSeleccionado && $scope.ticketVenta.tipoPago == "Fiado" ? $scope.clienteSeleccionado : "");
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
            //console.log("reenvio comprobante", $scope.arrayReenvio);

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
                //console.log("data reenvio comprobante", dataReenvio);
                var functionSuccess = function () {
                    console.log("reenvio comprobante exitoso");
                }
                dbSql.insertRow("tb_reenvio_comprobante", dataReenvio, functionSuccess);
            });
            $scope.limpiarReenvioComprobante();
        }

        $scope.abrirCajon = function () {
            if ($rootScope.isTPV) {
                //PluginPuertosTPV.abrirCajon();
            } else if (printer.available) {//Impresora Bluetooth
                DatecsPrinter.listBluetoothDevices()
                    .then(function (addresses) {
                        for (var cont = 0; addresses.length; cont++) {
                            var device = addresses[cont];
                            if (device.address == printer.macAddress) {
                                return DatecsPrinter.connect(device);
                            }
                        }
                    })
                    .then(function (success) {//Abre cajón de dinero
                        return DatecsPrinter.writeHex('1B700032FA');
                    })
                    .catch(function (error) {
                        console.error("No fue posible conectar la impresora.");
                    });
            }
            document.activeElement.blur();
        }

        $scope.modalRetoVenta = function (idReto) {
            if ($rootScope.networkStatusConnection) {
                $scope.retosArray = [];
                $scope.allRetosArray = [];
                $scope.montoMaximo = 0;
                $scope.porcentajeAcumulado = 0;
                $scope.porcentajeAcumuladoFaltante = 0;
                $scope.objetivo = 0;
                $scope.montoGanado = 0;
                $scope.numAplicados = 0;/**/
                $scope.totalOportunidades = 0;
                $scope.recompesaNumAplicados = 0;
                $scope.recompesaTotalOportunidades = 0;
                $scope.hasGanado = 0;
                $scope.retosLength = 0;
                $scope.filtro = {};
                $scope.monthString = "";

                /*Inicializa variables de filtro*/
                $scope.filtro.ordenReto = 'recompensa';
                $scope.filtro.historial = {};
                $scope.filtro.historial.cumplido = true;
                $scope.filtro.historial.noCumplido = true;
                $scope.filtro.tipoReto = { todos: true, compra: false, venta: false, ejecucion: false };
                $scope.filtro.fabricante = [];
                $scope.filtro.fabricante[0] = true;

                $scope.recompesaPorcentajeAcumulado = 0;
                $scope.totalGanar = 0;

                var monthArray = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
                montNumber = new Date().getMonth();
                $scope.monthString = monthArray[montNumber];

                $('#modalLoading').modal('show');

                firebase.database().ref("Tiendas/" + idTienda + "/retos").orderByKey().equalTo(idReto).once("value", function (snapshot) {
                    if (typeof snapshot.val() != undefined && snapshot.val() != null) {
                        // var retosDisponibles = Object.keys(snapshot.val());

                        //console.log("pide Do retos ",snapshot.val());
                        //console.log("pide Do retos con id grupo",snapshot.val());
                        var objectRetos = Object.keys(snapshot.val());
                        $scope.retosLength = objectRetos.length;
                        var retosGrupos = [];
                        var retosOrdinarios = [];
                        objectRetos.forEach(function (item, index) {
                            var reto = snapshot.child(item).val();

                            if (reto.status > 2) {
                                var lengthProds = $rootScope.prodRetos.length;
                                for (prodRetosPosition = 0; prodRetosPosition < lengthProds; prodRetosPosition++) {
                                    if ($rootScope.prodRetos[prodRetosPosition].idReto == item) {
                                        $rootScope.prodRetos.splice(prodRetosPosition, 1);
                                        prodRetosPosition--;
                                        lengthProds--;
                                    }
                                }
                                var lengthCarriers = $rootScope.carrierRetos.length;
                                for (carrierPosition = 0; carrierPosition < lengthCarriers; carrierPosition++) {
                                    if ($rootScope.carrierRetos[carrierPosition].idReto == item) {
                                        $rootScope.carrierRetos.splice(carrierPosition, 1);
                                        carrierPosition--;
                                        lengthCarriers--;
                                    }
                                }
                                //console.log('$rootScope.carrierRetos',$rootScope.carrierRetos);
                                //console.log('$rootScope.prodRetos',$rootScope.prodRetos);
                            }

                            if (reto.retosGrupo != undefined) {
                                retosGrupos.push(item);

                                if (!$scope.$$phase) $scope.$apply();
                            } else {
                                retosOrdinarios.push(item);
                                if (!$scope.$$phase) $scope.$apply();

                            }
                        });
                        //console.log("agrupados",retosGrupos);
                        //console.log("retosOrdinarios",retosOrdinarios);

                        var retosProcesados = {};
                        retosGrupos.forEach(function (item) {
                            var agrupar = angular.copy(snapshot.child(item).val());
                            var grupoReto = [];
                            agrupar.retosAgrupados = [];
                            agrupar.cumplidos = 0;
                            agrupar.totalGanar = 0;
                            for (var i = 0; i < agrupar.retosGrupo.length; i++) {
                                var indexToRemove = agrupar.retosGrupo.indexOf(agrupar.retosGrupo[i]);
                                if (objectRetos.indexOf(agrupar.retosGrupo[i]) > -1) {
                                    var retoToAdd = snapshot.child(agrupar.retosGrupo[i]).val();
                                    //console.log("agregar",retoToAdd);
                                    //  if (typeof agrupar.idReto != 'undefined') {
                                    // console.log("asssss",retoToAdd.idReto);
                                    // console.log("asssss",agrupar.retosGrupo[i]);
                                    agrupar.totalGanar = agrupar.totalGanar + retoToAdd.montoPremio;
                                    retoToAdd.idReto = agrupar.retosGrupo[i];
                                    if (retoToAdd.status == 3) {
                                        agrupar.cumplidos = agrupar.cumplidos + 1;
                                    }
                                    agrupar.retosAgrupados.push(retoToAdd);
                                    grupoReto[item] = agrupar;
                                    //console.log("remover",indexToRemove);
                                    if (indexToRemove > -1) {
                                        agrupar.retosGrupo.splice(indexToRemove, 1);
                                        i = i - 1;
                                    }
                                    agrupar.isGrupo = true;
                                    agrupar.idReto = item;
                                    console.log("agregar retoi agrupado", agrupar);
                                }
                            }
                            //console.log("el procesado ",retosProcesados[agrupar.grupoReto]);
                            if (retosProcesados[agrupar.grupoReto] == undefined) {
                                retosProcesados[agrupar.grupoReto] = agrupar;
                                retosOrdinarios.push(agrupar.grupoReto);
                            }
                        });
                        var objectNuevo = $.extend({}, retosProcesados, snapshot.val());
                        //console.log("el nuevo ",retosOrdinarios);
                        //console.log("el nuevo ",retosProcesados);
                        $scope.auxFabricantes = [];
                        retosOrdinarios.forEach(function (item, index) {
                            var reto = objectNuevo[item];
                            //console.log("retoo",reto);
                            var montoPremio = parseInt(reto.montoPremio, 10);
                            //console.log("monto premio",montoPremio);
                            montoPremio = Math.round(montoPremio * 100) / 100;
                            reto.montoPremio = (montoPremio).toFixed(2);
                            //console.log("monto premio",item);
                            //console.log("monto oferid",reto.oferId);
                            if (reto.oferId > 0) { console.log("monto oferid > 0"); } else { console.log("monto oferid == 0") };
                            if (reto.oferId > 0) {
                                // reto.objetivo = ;
                                //console.log("APLICADOS ",reto.aplicados);
                                //console.log("APLICADOS ",reto.maxAplicar);
                                reto.porcentajeAvance = parseInt(reto.aplicados * 100 / reto.maxAplicar);
                            } else {

                                reto.porcentajeAvance = parseInt(reto.cantidadAvance * 100 / reto.objetivo);
                            }

                            reto.hasGanado = parseFloat(reto.aplicados * parseFloat(reto.montoPremio));



                            //console.log("objetivo has ganado", reto.hasGanado );
                            //console.log("objetivo calculado",reto.porcentajeAvance);
                            //console.log("objetivo calculado",reto.tipoMedida);
                            reto.porcentajeFaltante = 100 - reto.porcentajeAvance;
                            reto.idReto = item;
                            //Validaciónes para Reto de Ejecución de Dos Fases
                            var ejecucionDosFases = false;

                            if (reto.tipoReto == 2 && reto.cantidadDias > 0) {
                                ejecucionDosFases = true;
                                reto.displayFase1 = true;
                                reto.displayFase1success = false;
                                reto.displayFase2 = false;
                                reto.displayFase2success = false;

                                if (reto.inicioReto) {
                                    reto.displayFase1 = false;
                                    reto.displayFase1success = true;
                                    var res = reto.inicioReto.split("-");
                                    var diaInicio = new Date(res[0], (res[1] - 1), res[2]);
                                    var hoy = new Date();
                                    var dif = hoy.setTime(hoy.getTime() - diaInicio.getTime());
                                    dif = hoy.getDate();
                                    reto.diaActual = dif;
                                    if (reto.diaActual == reto.cantidadDias) {
                                        reto.displayFase2 = true;
                                    }
                                    if (reto.status != 1 && reto.diaActual >= reto.cantidadDias) {
                                        reto.porcentajeAvance = 100;
                                        reto.diaActual = reto.cantidadDias;
                                        reto.displayFase2 = false;
                                        reto.displayFase2success = true;
                                    } else {
                                        if (reto.diaActual <= reto.cantidadDias) {
                                            reto.porcentajeAvance = (100 * reto.diaActual) / reto.cantidadDias;
                                            reto.cantidadAvance = reto.diaActual;
                                        } else {
                                            reto.porcentajeAvance = 100;
                                            reto.diaActual = reto.cantidadDias;
                                            reto.cantidadAvance = reto.cantidadDias;
                                        }
                                    }
                                }
                            }

                            reto.ejecucionDosFases = ejecucionDosFases;
                            //Validaciónes para Reto de Ejecución de Dos Fases -FIN

                            //$scope.retosArray.push(reto);
                            // var refs = firebase.database().ref("avanceReto");
                            // refs.equalTo(item;+"").on("value", function(snapshot) {
                            //   console.log("avance reto",snapshot);
                            // });
                            if (reto.tipoReto == 1 || reto.tipoReto == 2) {
                                firebase.database().ref("avanceRetoTienda/" + idTienda + "/").orderByChild("idReto").equalTo(item + "").once("value", function (snaps) {
                                    if (snaps.val() != null) {
                                        var objectAvances = Object.keys(snaps.val());
                                        var avanceArr = [];
                                        objectAvances.forEach(function (itemAvance, index) {
                                            //var avanceArr = [];
                                            var avanceFB = angular.copy(snaps.child(itemAvance).val());
                                            if (avanceFB.tiendaId == infoService.idTienda) {
                                                avanceArr.push(avanceFB);
                                                reto.avance = angular.copy(avanceArr);
                                                if (!$scope.$$phase) $scope.$apply();
                                            }

                                        });
                                    }
                                });
                            }



                            if (reto.status == 3) {
                                firebase.database().ref("moviminetosBolsa").orderByChild("retoId").equalTo(item + "").once("value", function (snaps) {
                                    if (snaps.val() != null) {
                                        var objectAvances = Object.keys(snaps.val());
                                        var movBolsa = [];
                                        objectAvances.forEach(function (itemAvance, index) {
                                            var avanceFB = angular.copy(snaps.child(itemAvance).val());
                                            avanceFB.fecha = avanceFB.fecha.split(" ")[0];
                                            firebase.database().ref("Tiendas/" + idTienda + "/bolsaFabricante/" + avanceFB.fabId).once("value", function (snapsf) {
                                                if (snapsf.val() != null) {
                                                    //console.log(snapsf.val());
                                                    //console.log(snapsf.val().logoFab);
                                                    avanceFB.logoFab = snapsf.val().logoFab;
                                                    movBolsa.push(avanceFB);
                                                    reto.movimientosBolsa = angular.copy(movBolsa);
                                                    if (!$scope.$$phase) $scope.$apply();
                                                }

                                            });
                                        });
                                    }
                                });
                            }

                            if ($scope.auxFabricantes.indexOf(reto.fabId) == -1) {
                                $scope.auxFabricantes.push(reto.fabId);
                            }

                            $scope.retosArray.push(reto);
                            $scope.allRetosArray.push(reto);
                            if (index == objectRetos.length - 1) {
                                $('#modalLoading').modal('hide');

                                ///
                                //FABRICANTE
                                ///
                                firebase.database().ref("catalogos/fabricantes").once("value", function (snapshot) {
                                    //firebase.database().ref("Tiendas/"+idTienda+"/bolsaFabricante").once("value",function(snapshot){
                                    $scope.fabricantesArray = [];
                                    var fabricantes = snapshot.val();
                                    if (typeof fabricantes != "undefined" || fabricantes != null) {
                                        var keys = Object.keys(fabricantes);
                                        if (keys.length > 0) {
                                            for (var i = 0; i < keys.length; i++) {
                                                var fabricante = fabricantes[keys[i]];
                                                fabricante.id = keys[i];
                                                var aux = angular.copy(fabricante);
                                                aux.conBorder = true;

                                                if ($scope.auxFabricantes.indexOf(parseInt(fabricante.id)) != -1) {
                                                    $scope.fabricantesArray.push(aux);
                                                }

                                            }
                                            $scope.$apply();

                                            var lastItems = $(".col-xs-6.con-imagen.conBorder.fabricante");
                                            lastItems.slice(lastItems.length - 2).removeClass("conBorder");
                                            $('#modalLoading').modal('hide');

                                            if (!$scope.$$phase) $scope.$apply();

                                        }
                                    }
                                });
                                // $scope.allRetosArray = angular.copy($scope.retosArray);
                                if (!$scope.$$phase) $scope.$apply();
                            }
                        });
                    }
                });

                $timeout(function () {
                    if ($scope.retosArray.length > 0) {
                        $('#modal-reto-ventas').modal('show');
                    } else {
                        $scope.errorShow(" <strong>No se obtuvieron datos del Reto. Favor de verificar su conexión a internet.</strong>");
                    }
                    $('#modalLoading').modal('hide');
                }, 3000);

            } else {
                $scope.errorShow(" <strong>Favor de verificar su conexión a internet</strong>");
            }
        };

        $scope.tipoRetoDescripcion = function (tipoReto) {
            var descripcionReto = "";

            switch (tipoReto) {
                case 1:
                    descripcionReto = "RETO COMPRA";
                    break;
                case 2:
                    descripcionReto = "RETO EJECUCION";
                    break;
                case 3:
                    descripcionReto = "RETO VENTA";
                    break;
                default:
                    descripcionReto = "";
                    break;
            }
            return descripcionReto;
        };

        //FUNCION SHOW DETAIL
        $scope.showDetail = function (idReto, retos) {
            //Validar que el atributo json venga lleno
            $scope.detalleGrupo = false;
            //console.log("retos param",retos);
            if (typeof retos != 'object') {
                retos = angular.fromJson(retos.replace(/(\r\n|\n|\r)/gm, ""));
            }

            var dateObject = new Date(Date.parse(retos.fechaFin));
            $scope.vigenciaReto = getFechaFormatoStr(retos.fechaInicio) + "-" + getFechaFormatoStr(retos.fechaFin);
            $scope.descripcionReto = retos.descripcion;
            $scope.extrasArray = retos.extras;
            $scope.terminosReto = retos.terminos;
            //console.log("retos param",$scope.terminosReto);

            if (!$scope.$$phase) $scope.$apply();

            $("#modal-detalle-reto").modal("show");
        }//*********** T E R M I N A   F U N C I O N   S H O W   D E T A I L *******

        $scope.deselectNew = function (idReto, retos) {
            console.log("deselect nuevo ", idReto);
            $("#hide" + idReto).css("display", "none");
            $scope.showDetail(idReto, retos);
            var nowNew = firebase.database().ref("Tiendas/" + idTienda + "/retos/" + idReto + "/status");
            nowNew.transaction(function (currentRank) {
                return 1;
            });

            $scope.allRetosArray.forEach(function (item) {
                if (item.idReto == idReto) {
                    item.status = 1;
                    $scope.$apply();
                }
            });

        }

        $scope.trustAsHtml = function (html) {
            newHtml = $sce.trustAsHtml(html);
            return newHtml;
        }

        $scope.trustAsSrc = function (src) {
            newSrc = $sce.trustAsResourceUrl(src);
            return newSrc;
        }

        $scope.showImgMuestra = function (url) {
            //console.log("url imagen",url);
            $("#src-img").attr("src", url);
            $('#modal-bigImg-reto').modal('show');
        }


        $scope.showVidMuestra = function (url) {
            //console.log("urslss",url);
            $scope.bigVid = $scope.trustAsSrc(url);
            //console.log("urslss",$scope.bigVid);

            if (!$scope.$$phase) $scope.$apply();
            $('#modal-bigVid-reto').modal('show');
        }


        //RETOS FIN

        function insertOffline(object) {
            var iterator = object.producto.length;
            for (var i = 0; i < iterator; i++) {
                object.producto[i].nombre = object.producto[i].nombre.replace(/[^\w\s]/gi, '');
                object.producto[i].descripcion = object.producto[i].descripcion.replace(/[^\w\s]/gi, '');
                if (i + 1 == iterator) {
                    dbSql.makeInDB(
                        "insert into  tb_movimientos_offline values ('" + object.id + "','" + JSON.stringify(object) + "') ", [],
                        function (tx, rs) {
                            console.log("registro_controller | movimientos offline", rs);
                        },
                        function (err) {
                            console.log("Error al crear tabla de offline", err);
                        }
                    );
                }
            }

        }

        function deleteRegistros(array) {
            array.forEach(function (element, index) {
                dbSql.makeInDB(
                    "delete  from  tb_movimientos_offline where idMovimiento =" + element.id, [],
                    function (tx, rs) {
                        console.log("movimiento borrado");
                    },
                    function (err) {
                        console.log("error al borrar venta", err);
                    });
            });
        }

        function fbDatabaseWrite(object) {
            var ref = firebase.database().ref("ventasGenerales/");
            object.idTienda = parseInt(infoService.idTienda, 10);
            object.IdCajeroFb = infoService.IdCajeroFb;

            //object.idUsuarioOrigen = infoService.idUsuarioOrigen;
            var key = ref.child("ventasGenerales").push().key;
            ref.child(key).set(object);
            //
            // var refGeneral = firebase.database().ref( "ventasGeneral/"+infoService.idTienda);
            // var keyGeneral = refGeneral.child(infoService.idTienda).push().key;
            // refGeneral.child(keyGeneral).set(object);
        };

        function writeFbSale(object) {
            object.timeStamp = firebase.database.ServerValue.TIMESTAMP;
            if ($rootScope.networkStatusConnection) {
                dbSql.makeInDB(
                    "select * from  tb_movimientos_offline", [],
                    function (tx, rs) {
                        var jsonObjects = [];
                        var it = rs.rows.length;
                        if (it == 0) {
                            console.log("venta incompleta", object);
                            fbDatabaseWrite(object);
                        } else {
                            for (var i = 0; i < it; i++) {
                                var venta = JSON.parse(rs.rows[i].objeto.replace('"{"', '{"').replace('"}"', '"}'));
                                jsonObjects.push(venta);
                                if (i + 1 == it) {
                                    //console.log(jsonObjects);
                                    jsonObjects.forEach(function (element, index) {
                                        fbDatabaseWrite(element);
                                        if (index + 1 == it) {
                                            fbDatabaseWrite(object);
                                            deleteRegistros(jsonObjects);
                                        }
                                    });
                                }
                            }
                        }
                    },
                    function (err) {
                        console.log("Error al crear tabla de offline", err);
                        fbDatabaseWrite(object);
                    }
                );
            } else {
                object.idTienda = parseInt(infoService.idTienda, 10);
                object.idDevice = parseInt(infoService.idDevice, 10);
                object.IdCajeroFb = infoService.IdCajeroFb;
                //object.idUsuarioOrigen = infoService.idUsuarioOrigen;
                insertOffline(object);
            }
        }
        /*funciones para el manejo de subida de estructura de ventas */
        function checkProdStructure(object) {
            var prodStucture = ["upc", "piezas", "nombre", "descripcion", "precio", "total", "subtotal", "descuento", "idOferta",
                "isFavorito", "pagoTarjeta", "costo", "salidaG", "numOfertas", "odpId", "prodId", "existencia",
                "rotacion", "idPaquete", "retos"
            ];
            for (var i = 0; i < object.length; i++) {
                var validator = JSON.parse(JSON.stringify(object[i]));
                var keys = Object.keys(validator);
                for (var j = 0; j < prodStucture.length; j++) {
                    if (keys.indexOf(prodStucture[j]) === -1) {
                        return false;
                    } else {
                        if (i + 1 == object.length && j + 1 == prodStucture.length) {
                            return true;
                        }
                    }
                }
            }
        }


        function checkSaleStructure(object) {
            //console.log("objectToinsert", object);
            var saleStructure = ["id", "fecha_hora", "cajero", "total", "intento", "tipoPago", "comision", "generoEdad_id",
                "idTransaccion", "producto", "idDevice"
            ];
            var saleValidator = JSON.parse(JSON.stringify(object));
            var keys = Object.keys(saleValidator);
            for (var j = 0; j < saleStructure.length; j++) {
                if (keys.indexOf(saleStructure[j]) === -1) {
                    alert(saleStructure[j]);
                } else {
                    if (j + 1 == saleStructure.length) {
                        if (checkProdStructure(object.producto)) {
                            console.log("venta incompleta", object);
                            delete object.descuentoTotal;
                            delete object.generoEdad_id;
                            delete object.intento;
                            delete object.subtotal;
                            object.tipoPago = parseInt(object.tipoPago, 10);
                            object.countDetalle = object.producto.length;
                            object.versionApp = infoService.versionApp;
                            if (infoService.IdCajeroFb == -1) {
                                object.aliasUsuarioOrigen = infoService.alias + "|Admin";
                            } else {
                                object.aliasUsuarioOrigen = infoService.alias + "|" + infoService.IdCajeroFb;
                            }
                            writeFbSale(object);
                        }
                    }
                }
            }

        };

        /*
     * Apartado para funciones de devolucion de productos
     * Alex
     */

        /*
         * Función para realizar una devolucion de productos
         */
        $scope.pagoDevolucion = function () {
            $scope.procesoQpay = false;
            if (!$rootScope.$$phase) $rootScope.$apply();
            var saleArray = null;
            var totalSale = null;
            if ($scope.venta == 1) {
                saleArray = angular.copy($scope.venta1);
                totalSale = $scope.total1;
            } else if ($scope.venta == 2) {
                saleArray = angular.copy($scope.venta2);
                totalSale = $scope.total2;
            } else if ($scope.venta == 3) {
                saleArray = angular.copy($scope.venta3);
                totalSale = $scope.total3;
            }
            if ($rootScope.networkStatusConnection) {
                if ($scope.validateProductsForReturn(saleArray)) {
                    var arrayDataCondition = [];
                    var condition = "id in (";
                    for (var i = 0; i < saleArray.length; i++) {
                        if (saleArray[i].statusMultiproduct) {
                            saleArray[i].id = saleArray[i].valuesOld.id;
                            saleArray[i].nombre = saleArray[i].valuesOld.nombre;
                            saleArray[i].precioVenta = parseFloat(saleArray[i].valuesOld.precioUnitario).toFixed(2);
                            saleArray[i].numProdExistencia = saleArray[i].numProdExistencia * saleArray[i].valuesOld.cantidadPaquete;
                        }
                        if (saleArray[i].isAgranel) {
                            saleArray[i].numProdExistencia = saleArray[i].stockDescount;
                        }
                        arrayDataCondition.push(saleArray[i].id);
                        condition += "?,";
                    }
                    condition = String(condition).substring(0, String(condition).length - 1) + ")";//Se quita la ultima coma

                    //Se realiza una consulta para obtener el stock correcto desde base de datos
                    var arrayColumns = ["*"]

                    var functionSuccess = function (tx, rs) {

                        if (rs.rows.length > 0) {
                            for (var j = 0; j < saleArray.length; j++) {
                                for (var i = 0; i < rs.rows.length; i++) {
                                    if (rs.rows.item(i).id == saleArray[j].id) {
                                        saleArray[j].totalExistencia = rs.rows.item(i).numProdExistencia;
                                        saleArray[j].precioCompraUnidad = rs.rows.item(i).precioCompra;
                                        break;
                                    }
                                }
                            }
                        }

                        $scope.inventoryEntry(angular.copy(saleArray), angular.copy(totalSale));
                    };
                    dbSql.selectRows("tb_inventario", arrayColumns, condition, arrayDataCondition, functionSuccess);

                } else {
                    $scope.messageShow(" <strong>¡Ups!</strong> No es posible realizar una devolución de algún producto agregado.");
                }
            } else {
                $scope.messageShow(" <strong>¡Ups!</strong> Es necesario internet para este proceso.");
            }
        }

        /*
        * Funcion para generar entrada de inventario
        */
        $scope.inventoryEntry = function (saleArray, totalSale) {
            var bndSuccess = true;
            var productosEntrada = [];
            var entradaInventarioConsolidado = {};
            var productosTotal = saleArray.length;
            var cantidadTotalEntrada = 0;
            var cantidadSuma = 0;
            var cantidadSumaGanancia = 0;

            for (var index = 0; index < saleArray.length; index++) {
                productosEntrada.push($scope.productReturnFormat(saleArray[index], index));

                //Calcular Cantidad Total de precio compra
                var preciosub = ($rootScope.numberValidate(saleArray[index].precioCompra, true, false, true)) ? 0 : saleArray[index].precioCompra;
                var precio = parseFloat(preciosub);
                var cantidad = ($rootScope.numberValidate(saleArray[index].numProdExistencia, true, false, true)) ? 0 : saleArray[index].numProdExistencia;
                var preciovensub = ($rootScope.numberValidate(saleArray[index].precioVenta, true, false, true)) ? 0 : saleArray[index].precioVenta;
                var precioventa = parseFloat(preciovensub);
                if (saleArray[index].isAgranel) {
                    cantidadSumaGanancia += (precioventa - precio);
                    cantidadTotalEntrada = cantidadTotalEntrada + precio;
                } else {
                    cantidadSumaGanancia += (precioventa - precio) * cantidad;
                    cantidadTotalEntrada = cantidadTotalEntrada + (cantidad * precio);
                }
                cantidadTotalEntrada = Math.round(parseFloat(cantidadTotalEntrada) * 100) / 100;

                //Calcular Total de existencia a ingresar
                cantidadSuma += cantidad;
            }


            //console.log("productosEntrada", productosEntrada);
            entradaInventarioConsolidado.fechaHora = getFormattedDate();
            entradaInventarioConsolidado.totalProductos = productosTotal;
            entradaInventarioConsolidado.costoProductos = cantidadTotalEntrada;
            entradaInventarioConsolidado.productos = productosEntrada;
            entradaInventarioConsolidado.totalGeneral = cantidadSuma;


            var newPostKey = firebase.database().ref().child('/Tiendas/' + idTienda + '/entradasInventario/').push().key;
            var updates = {};
            updates['/Tiendas/' + idTienda + '/entradasInventario/' + newPostKey] = entradaInventarioConsolidado;

            for (var i = 0; i < productosEntrada.length; i++) {
                var quedan = parseInt(productosEntrada[i].existenciaAnterior) + parseInt(productosEntrada[i].numPiezas);

                var pcompra = Math.round(((saleArray[i].isAgranel && saleArray[i].precioCompraUnidad) ? saleArray[i].precioCompraUnidad : saleArray[i].precioCompra) * 100) / 100;

                dbSql.makeInDB("UPDATE tb_inventario SET numProdExistencia =" + quedan + ",precioCompra =" + pcompra + "  where id =" + productosEntrada[i].idProducto + "", [],
                    function (data1, results) {
                        console.log(results);
                    },
                    function (dataError) {
                        console.log("Error ", dataError);
                    });
            }

            for (var i = 0; i < productosEntrada.length; i++) {
                dbSql.makeInDB("SELECT * FROM tb_inventario WHERE id=" + productosEntrada[i].idProducto, [], function (t, rs) {
                    if (rs.rows.length > 0) {
                        $scope.sendTPVInventory(rs.rows.item(0), true, cantidadSuma);
                    } else {
                        $scope.messageShow(" <strong>¡Ups!</strong> No se encontro el producto para dar entrada de inventario.");
                    }
                });
            }
            firebase.database().ref().update(updates);
            $scope.saveOutCash(totalSale, cantidadSumaGanancia);
        }

        /*
         * Funcion para generar salida de dinero
         */
        $scope.saveOutCash = function (totalSale, cantidadSumaGanancia) {
            var cSalida = parseFloat(totalSale);
            var cDisponibleSalida = parseFloat(0);
            var descripcionSalida = "Devolución de producto desde ventas";

            var d = new Date();
            var t = d.getTime();
            var m = d.getMonth() + 1;
            m = m < 10 ? "0" + m : m;
            var date = d.getDate() < 10 ? "0" + d.getDate() : d.getDate();

            var salida = {
                tipo: 2, //salida
                tipoPago: 1, //efectivo
                idVenta: "-1",
                idCajero: "-1", //
                usuarioOrigen: idTienda,
                idProd: "-1",
                descripcion: descripcionSalida,
                subCat: "-1",
                fab: "-1",
                monto: cSalida,
                ganancia: cantidadSumaGanancia,
                estado: 0,
                tipoTransaccion: 1, //Este uno es el id de devolucion
                fecha: d.getFullYear() + "-" + m + "-" + date + " " + d.getHours() + ":" + d.getMinutes() + ":" + d.getSeconds()
            };

            var insertSalida = {};
            var newPostKey = firebase.database().ref().child("Tiendas/" + idTienda + "/transaccion/").push().key;
            insertSalida["Tiendas/" + idTienda + "/transaccion/" + newPostKey] = salida;
            firebase.database().ref().update(insertSalida);


            //Cerrar la devolución
            if ($scope.venta == 1) {
                $scope.total1 = 0;
                $scope.venta1 = [];
                $scope.ofertas1 = null;
            } else if ($scope.venta == 2) {
                $scope.total2 = 0;
                $scope.venta2 = [];
                $scope.ofertas2 = null;
            } else {
                $scope.total3 = 0;
                $scope.venta3 = [];
                $scope.ofertas3 = null;
            }
            $scope.messageShow("<strong>¡Devolución exitosa!</strong>Se registró la salida de dinero y entrada de inventario.");
        }

        /*
         * Función para Validar que no tenga TA, TE y PS
         */
        $scope.validateProductsForReturn = function (saleArray) {
            var bnd = true;
            for (var i = 0; i < saleArray.length; i++) {
                if (saleArray[i].carrierSale || saleArray[i].paymentServiceSale || saleArray[i].electronicCardsSale) {
                    bnd = false;
                    break;
                }
            }
            return bnd;
        }
        /*
         * Función para formatear el objeto
         */
        $scope.productReturnFormat = function (objectProduct, index) {
            var prod = {};
            prod.id = new Date().getTime() + "-" + index;
            prod.fechaHora = $scope.getFormattedDate();
            prod.idProducto = objectProduct.id+"";
            prod.idCajero = 0;
            prod.nombreProducto = objectProduct.nombre;

            prod.precio = parseFloat(objectProduct.precioVenta);
            // (objectProduct.isAgranel === "true" || objectProduct.isAgranel == true)?numPiezas*1000:numPiezas
            prod.numPiezas = parseInt((objectProduct.isAgranel === "true" || objectProduct.isAgranel == true) ? parseInt(objectProduct.stockDescount) : parseInt(objectProduct.numProdExistencia));
            prod.tipo = 3;
            prod.descripcion = "ENTRADA_PRODUCTO"
            prod.isAgranel = objectProduct.isAgranel;
            prod.existenciaAnterior = parseInt(objectProduct.totalExistencia);
            return prod;
        }

        /*
         * generarFechaFormateada para FB
         */
        $scope.getFormattedDate = function () {
            var date = new Date();
            var month = date.getMonth() + 1;
            var day = date.getDate();
            if (month <= 9) {
                month = "0" + month;
            }

            if (day <= 9) {
                day = "0" + day;
            }
            var str = date.getFullYear() + "-" + month + "-" + day + " " + date.getHours() + ":" + date.getMinutes() + ":" + date.getSeconds();

            return str;
        }
        /*
         * FIN Apartado para funciones de devolucion de productos
         */

    }]); //FIN angular.element(document).ready
/*Fin Document Ready*/
// });
