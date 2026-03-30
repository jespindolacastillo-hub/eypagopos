app.controller('pedidos_controller', function($scope, $location, $rootScope, $q, $geolocation, $serviceOrder, $scanCB, Socialshare, $timeout, $printService){
	
	$rootScope.direccion = $location.path();
	//Bandera para mostrar formulario de configuración
    $scope.showFormConfiguration = false;
    $scope.configurationObj = {};
    $scope.orderList = [];
    $scope.orderListHistory = [];
    $scope.showDetailOrder = false;
    $scope.showDetailOrderHistory = false;
    $scope.orderDetail = {};
    $scope.showBtnReportChange = false;
    $scope.tabActiveOrderList = 'activos';
    $scope.orderLocation = {};

    //Efectivo
    $scope.amountCalculator = 0;

    //onBackPressed
    $rootScope.backHeaderOrder=function(){
        
        //Función en panel de configuración
        if($scope.showFormConfiguration){ //Configuración de pedido
            if($scope.showBtnCloseSetting){ // Se puede cancelar la configuración
                $scope.closeSettings();
            }else{
                window.location = "#home";
            }
        }
        //Función en lista de Historial o Activos
        else if(!$scope.showFormConfiguration && !$scope.showDetailOrder && !$scope.showDetailOrderHistory){
            if($scope.tabActiveOrderList == 'historial'){
                $scope.tabActiveOrderList = 'activos';
            }else{
                window.location = "#home";
            }
        }
        //Funcionalidad en detalle de Activos
        else if(!$scope.showFormConfiguration && $scope.showDetailOrder){
            $scope.closeDetails();
        }
        //Funcionalidad en detalle de Historial
        else if(!$scope.showFormConfiguration && $scope.showDetailOrderHistory){
            $scope.closeDetails();
        } else {
            window.location = "#home";
        }
    }

	/**
	 * Habilita la rotación únicamente en dispositivos ios.
	 * Return true para habilitar o Return false para deshabilitar.
	 */
	window.shouldRotateToOrientation = function(degrees) {
 		return true;
	}

    //Función de inicio
    $scope.initPedidos = function(){
        //Validar pedidos
        $scope.loadConfiguration()
        .then(function () {
            console.log('Configuración validada.');
            return $scope.getOrderActive();
        })
        .then(function(arrayObject){ //Cargando pedidos
            if(arrayObject === undefined){
                console.log("No se consumio el servicio");
            }else{
                if(arrayObject){
                    $scope.orderList = arrayObject;
                }else{
                    $scope.messageShow("No se encontraron pedidos activos");
                }
            }
            return $scope.cargarGooogleMaps();
        })
        .then(function(){
            console.log("Librería de mapa cargado");
        })
        .catch(function (error) {
            console.error("Error al iniciar el modulo de pedidos.");
        });

        //Cargar comisiones de Tarjetas
        //validar si las comisionesVentas esta vacio nos vamos a consultar.
        if (!$rootScope.comisionesDeVentas) {
            /********************************************************
             * Se obtienen comisiones
             *********************************************************
            * Se relaiza consulta para obtener las comisiones de qpay
            * a firebase
            ********************************************************/
            $rootScope.getQpayCommission().then(function(res) {
                console.log('comisiones cargadas');
                $rootScope.comisionesDeVentas = res.comisiones;
                $rootScope.proveedorDeVentas = res.proveedor;
                $rootScope.versionComisiones = res.versionComisiones;

                $scope.cargarComisiones();
            }, function(err) {
                console.log('comisiones no cargadas problemas con el internet ');
                $rootScope.comisionesDeVentas = [];
            });
        } else {
            $scope.cargarComisiones();
        }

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

        /**
         * Conectar impresora bluetoth
         */
        if(!$rootScope.isTPV){
            $rootScope.permisosBluetooth($rootScope.getBluetoothDeviceList);
        }
    }

    //Función para validar configuración
    $scope.loadConfiguration = function(){
        var deferred = $q.defer();
        let infoPedido = localStorage.getItem('infoPedido'); 
        if(infoPedido){
            $scope.configurationObj = JSON.parse(infoPedido)
        }
        if (infoPedido && $scope.configurationObj && $scope.configurationObj.active == true){
            deferred.resolve();
        }else{
            $scope.showFormConfiguration = true;
            deferred.resolve();
        }
        
        return deferred.promise;
    }

    //Función para marcar y desmarcar lectores de tarjetas en la configuración
    $scope.selectTypePaymentTarject = function(typeLector){
        var itemQPayID = 1;//Cambiar por ID del catalogo
        console.log("$scope.configurationObj",$scope.configurationObj, typeLector);
    }

	//Función para guardar configuración
	$scope.saveConfiguration = function(){
		$scope.validateFormConfig($scope.configurationObj)
        .then(function(){//Validación de formulario
            return $scope.sendConfiguration($scope.configurationObj);
        })
        .then(function () {//Guardar en servidor
            $scope.configurationObj = angular.copy($scope.configurationObj);
            localStorage.setItem('infoPedido',JSON.stringify($scope.configurationObj)); 
            $scope.showFormConfiguration = false;
            $scope.loadOrderActive();
            $rootScope.configurationOrderObj = $scope.configurationObj;
        })
        .catch(function (error) {
            //Se regresa la configuración anterior
            let infoPedido = localStorage.getItem('infoPedido'); 
            if(infoPedido){
                $scope.configurationObj = JSON.parse(infoPedido)
            }
            $scope.messageShow(error);
            console.error(error);
        });
	}

    //Function validate form configuration
    $scope.validateFormConfig = function(objConfiguration){
        var deferred = $q.defer();
        let bndDeferred = true;
        let bndDeferredMsg = "";
        
        if(objConfiguration && objConfiguration.costo && objConfiguration.costo > 0){
            bndDeferred = true;
        }else{
            bndDeferred = false;
            bndDeferredMsg = "Ingresa un costo valido";
        }
        if(objConfiguration && objConfiguration.tiempoEntrega && objConfiguration.tiempoEntrega > 0){
            bndDeferred = true;
        }else{
            bndDeferred = false;
            bndDeferredMsg = "Ingresa un tiempo de entrega valido";
        }

        //Validar bandera activa de tarjetas
        if(objConfiguration.qPay){
            if(objConfiguration.arrayLectores && Object.keys(objConfiguration.arrayLectores).length > 0){
                let bndLectActive = false;
                let arrayLec = Object.keys(objConfiguration.arrayLectores);

                for(var i=0;i<arrayLec.length;i++){
                    if(objConfiguration.arrayLectores[arrayLec[i]]){
                        bndLectActive = true;
                        break;
                    }
                }
                if(!bndLectActive){
                    $scope.configurationObj.qPay = false;
                }
            }else{
                $scope.configurationObj.qPay = false;
            }
        }

        if(bndDeferred){
            deferred.resolve("OK");
        }else{
            deferred.reject(bndDeferredMsg);
        }
        
        return deferred.promise;
    }

    //Cargar formas de pago de tarjetas marcadas
    $scope.showTypesTarjectPayments = function(){
        return $scope.arrayLectores.filter(function(item){if($scope.configurationObj.arrayLectores[item.id]){return item;}})
    }

    //Función para guardar en el servidor la configuración
    $scope.sendConfiguration = function(objConfiguration){
        //ToDo:Consumir servicio
        var deferred = $q.defer();
        
        var functionErrorService = function(err){
            $('#modalLoadingPedidos').modal('hide');
            deferred.reject(err);
        }
        $(".download_text").html( "Guardando configuración." );
        $('#modalLoadingPedidos').modal('show');
        $serviceOrder.saveConfiguration(objConfiguration).then(
            function (objService) {
                if(objService && objService == "OK"){
                    $('#modalLoadingPedidos').modal('hide');
                    deferred.resolve();
                } else {
                    functionErrorService("Respuesta inesperada del servicio.");
                }
            },
            functionErrorService
        ).catch(functionErrorService);
        
        return deferred.promise;

    }


    $scope.loadOrderActive = function(){
            $scope.getOrderActive()
            .then(function(arrayObject){
                if(arrayObject){
                    $scope.orderList = arrayObject;
                    if (!$scope.$$phase) $scope.$apply();
                }else{
                    $scope.messageShow("No se encontraron pedidos activos");
                }
            })
            .catch(function (error) {
                $scope.messageShow(error);
            });
    }

    $scope.loadOrderActiveReload = function(){
        $scope.getOrderActive()
        .then(function(arrayObject){
            if(arrayObject){
                $scope.orderList = arrayObject;
                for (let index = 0; index < $scope.orderList.length; index++) {
                    let element = $scope.orderList[index];
                    if($scope.orderDetail && $scope.orderDetail.idx != undefined && $scope.orderDetail.idPedido == element.idPedido){
                        $scope.orderDetail.idx = index;
                    }
                }
                if (!$scope.$$phase) $scope.$apply();
            }else{
                $scope.messageShow("No se encontraron pedidos activos");
            }
        })
        .catch(function (error) {
            $scope.messageShow(error);
        });
    }

    $rootScope.$on("rootLoadOrder", function (event, section) {
        if ($scope.tabActiveOrderList == 'historial'){
            $scope.loadOrderActiveReload();
            $scope.loadOrderActiveHistory($scope.activeFilterHistory);
        }else if($scope.tabActiveOrderList == 'activos'){
            $scope.loadOrderActiveReload();
        }
    });

    //Función para cargar listado de pedidos activos
    $scope.getOrderActive = function(){
        //ToDo:Consumir servicio
        var deferred = $q.defer();
        if($scope.configurationObj && $scope.configurationObj.active == true){
            $( ".download_text" ).html( "Cargando pedidos activos ..." );
            $('#modalLoadingPedidos').modal('show');
            var functionErrorService = function(err){
                $('#modalLoadingPedidos').modal('hide');
                $scope.orderList = [];
                deferred.reject(err);
            }
    
            let consultaHistorial = false;
            $serviceOrder.getOrder(consultaHistorial).then(
                function (arrayOrderList) {
                    if(arrayOrderList){
                        $('#modalLoadingPedidos').modal('hide');
                        deferred.resolve(arrayOrderList);
                    } else {
                        functionErrorService("Respuesta inesperada del servicio.");
                    }
                },
                functionErrorService
            ).catch(functionErrorService);
        }else{
            deferred.resolve([]);
        }
        return deferred.promise;

    }

    $scope.activeFilterHistory = null;
    $scope.loadOrderActiveHistory = function(filterOption = 1){ //Filtro Ultimos 7 días
            $scope.activeFilterHistory = null;
            let textLoading = "Cargando historíal de pedidos ...";
            switch (filterOption) {
                case 1:
                    $scope.activeFilterHistory = 1;
                    textLoading = "Cargando historíal de 7 días";
                    break;
                case 2:
                    $scope.activeFilterHistory = 2;
                    textLoading = "Cargando historíal del mes actual";
                    break;
                case 3:
                    $scope.activeFilterHistory = 3;
                    textLoading = "Cargando historíal del mes anterior";
                    break;
                case 4:
                    $scope.activeFilterHistory = 4;
                    textLoading = "Cargando historíal de 2 meses atrás";
                    break;
                        
                default:
                    break;
            }
            $( ".download_text" ).html( textLoading );
            $('#modalLoadingPedidos').modal('show');
            $scope.getOrderHistory(filterOption)
            .then(function(arrayObject){
                if(arrayObject){
                    $scope.orderListHistory = arrayObject;
                    if (!$scope.$$phase) $scope.$apply();
                }else{
                    $scope.messageShow("No se encontraron pedidos");
                }
                $('#modalLoadingPedidos').modal('hide');
            })
            .catch(function (error) {
                $('#modalLoadingPedidos').modal('hide');
                $scope.messageShow(error);
            });
    }

    /**
      * Obtener iniciales del nombre
      */
	 $scope.getInicialesNombre = function(nombre){
        let iniciales = "";
        if(nombre && nombre!=""){
            let arrayName = nombre.split(" ");
            for (let index = 0; (index <= 1 && index < arrayName.length) ; index++) {
                iniciales = iniciales + arrayName[index].substring(0, 1);
            }
        }
        return iniciales;
    }

    //Función para cargar listado de historial de ordenes
    $scope.getOrderHistory = function(filterOption){
        //ToDo:Consumir servicio
        var deferred = $q.defer();
        if($scope.configurationObj && $scope.configurationObj.active == true){
            // $( ".download_text" ).html( "Cargando historíal de pedidos ..." );
            // $('#modalLoadingPedidos').modal('show');
            var functionErrorService = function(err){
                $('#modalLoadingPedidos').modal('hide');
                $scope.orderListHistory = [];
                deferred.reject(err);
            }
    
            let consultaHistorial = true;
            // let filterOption = 1; 
            $serviceOrder.getOrder(consultaHistorial, filterOption).then(
                function (arrayOrderList) {
                    if(arrayOrderList){
                        $('#modalLoadingPedidos').modal('hide');
                        deferred.resolve(arrayOrderList);
                    } else {
                        functionErrorService("Respuesta inesperada del servicio.");
                    }
                },
                functionErrorService
            ).catch(functionErrorService);
        }else{
            deferred.resolve([]);
        }
        return deferred.promise;
    }

    //Función para obtener nombre de imagen por estatus del pedido
    $scope.getImageByStatusOrder = function(order)
    {
        switch (order.idStatus) {
            case 1:
                return "pendingOrder";
                break;
            case 2:
                return "pendingOrder";
                break;
        
            case 3:
                return "pendingOrder";
                break;
        
            case 4:
                return "pendingOrder";
                break;
        
            case 5:
                return "pendingOrder";
                break;
        
            case 6:
                return "completeOrder";
                break;
    
    
            case 7:
                return "cancelOrder";
                break;


            case 8:
                return "completeOrder";
                break;
                    
                                    
            case 0:
                return "pendingOrder";
                break;
            default:
                return "pendingOrder";
                break;
        }
    }

    //Altura por porcentaje en un id
    $scope.getHeightHeaderPorcentageCenter = function (porcentage, classElement) {
        var height 				= $(window).height();
        var divHeader 			= 66;
        var divFooter 			= 110;
        var divPorcentageTotal 	= height - (divHeader + divFooter);
        var divCalculatePorcentage = divPorcentageTotal * (porcentage/100);
        $("."+classElement).css("height",divCalculatePorcentage+"px");
    }

    //Abrir modal de configuración
    $rootScope.openSettingsPedidos = function(){
        //Cierra menú del header
        $("#dynamicToggle3").dropdown("toggle");
        $scope.showFormConfiguration = true;
        $scope.showBtnCloseSetting = true;
    }
    //Cerrar vista de configuración
    $scope.closeSettings = function(){
        $scope.showFormConfiguration = false;
    }

    //Función para cargar detalle de pedido
    $scope.showDetail = function(orderItem, idx){
        $scope.showDetailOrder = true;
        $( ".download_text" ).html( "Cargando el detalle del pedido ..." );
        $('#modalLoadingPedidos').modal('show');
        $scope.getDetailOrderActive(orderItem, true)
        .then(function(arrayObject){
            if(arrayObject){
                if(arrayObject.idStatus == 1){
                    $(".download_text").html( "Pedido en elaboración.");
                    var functionErrorService = function(err){
                        $('#modalLoadingPedidos').modal('hide');
                        $scope.messageShow("Error al marcar el pedido como en elaboración: "+err);
                    }
                    $serviceOrder.changeStatusOrder(arrayObject.idPedido, 2, arrayObject.idTipoPago).then(
                        function (objService) {
                            if(objService && objService == "OK"){
                                $('#modalLoadingPedidos').modal('hide');
                                $scope.messageShow("Pedido - En elaboración");
                                $scope.orderDetail = arrayObject;
                                $scope.orderDetail.idx = idx; //Despues remover, solo simula el cambio de estatus
                                if (!$scope.$$phase) $scope.$apply();
                            } else {
                                functionErrorService("Respuesta inesperada del servicio.");
                            }
                        },
                        functionErrorService
                    ).catch(functionErrorService);
                }else{
                    $('#modalLoadingPedidos').modal('hide');
                    $scope.orderDetail = arrayObject;
                    $scope.orderDetail.idx = idx;
                    if (!$scope.$$phase) $scope.$apply();
                }
            }else{
                $scope.messageShow("No se encontro el pedido");
                $('#modalLoadingPedidos').modal('hide');
            }
        })
        .catch(function (error) {
            $('#modalLoadingPedidos').modal('hide');
            $scope.messageShow(error);
        });
    }

     //Función para cargar detalle de pedido
     $scope.showDetailHistory = function(orderItem, idx){
        $scope.showDetailOrderHistory = true;
        $( ".download_text" ).html( "Cargando el detalle del pedido ..." );
        $('#modalLoadingPedidos').modal('show');
        $scope.getDetailOrderActive(orderItem)
        .then(function(arrayObject){
            if(arrayObject){
                $scope.orderDetailHistory = arrayObject;
                $scope.orderDetailHistory.idx = idx; //Despues remover, solo simula el cambio de estatus
            }else{
                $scope.messageShow("No se encontro el pedido");
            }
            $('#modalLoadingPedidos').modal('hide');
        })
        .catch(function (error) {
            $('#modalLoadingPedidos').modal('hide');
            $scope.messageShow(error);
        });
    }

    $scope.closeDetails = function(){
        $scope.showBtnReportChange = false;
        $scope.showDetailOrder = false;
        $scope.showDetailOrderHistory = false;
        let bndReload = angular.copy($scope.orderDetail.idStatus);
        $scope.orderDetail = {};
        if($scope.tabActiveOrderList == 'activos' && bndReload != 5){
            $scope.loadOrderActive();
        }
    }

    //Función para cargar listado de pedidos activos
    $scope.getDetailOrderActive = function(orderItem, notCloseLoading = false){
        //ToDo:Consumir servicio
        var deferred = $q.defer();
        if(orderItem && orderItem.idPedido){
            $( ".download_text" ).html( "Cargando detalle del pedido "+orderItem.idPedido+"..." );
            $('#modalLoadingPedidos').modal('show');
            var functionErrorService = function(err){
                $('#modalLoadingPedidos').modal('hide');
                deferred.reject(err);
            }
    
            $serviceOrder.getOrderById(orderItem.idPedido).then(
                function (arrayOrderList) {
                    if(arrayOrderList){
                        if(!notCloseLoading){
                            $('#modalLoadingPedidos').modal('hide');
                        }
                        deferred.resolve(arrayOrderList);
                    } else {
                        functionErrorService("Respuesta inesperada del servicio.");
                    }
                },
                functionErrorService
            ).catch(functionErrorService);
        }else{
            deferred.reject("No se pudo seleccionar el pedido");
        }

        return deferred.promise;
    }

    /**
     * COntrol para buscar nuevo producto
     */
    //Abrir modal de busqueda
    $scope.addProdModal = function(){
        $("#modalSearchProd").modal("show");
        $scope.objSearchResult = [];
        $scope.textSearchProductOrder = "";
    }

    $scope.selectedProdAdd = function(obj){

        if($scope.orderDetail && $scope.orderDetail.productos){
            let prodInList = false;
            for (let i = 0; i < $scope.orderDetail.productos.length; i++) {
                if($scope.orderDetail.productos[i].idProd == obj.id){
                    if (obj.isAgranel == true || obj.isAgranel == "true") {
                        $scope.loadModalGranel(obj);
                        $scope.modalGranel();
                        prodInList = true;
                        break;
                    }else{
                        $scope.showBtnReportChange = true;
                        $scope.addOrSubtractProd(i,true);
                        prodInList = true;
                        break;
                    }
                }
            }
            if(!prodInList){
                let objProd = {
                    "idProd": obj.id,
                    "nombre": obj.nombre,
                    "precio": obj.precioVenta,
                    "cantidad": 1,
                    "total": (obj.precioVenta * 1),
                    "codigoBarras": obj.codigoBarras
                };

                if (obj.isAgranel == true || obj.isAgranel == "true") {
                    $scope.loadModalGranel(obj);
                    $scope.modalGranel();
                } else {
                    $scope.showBtnReportChange = true;
                    $scope.orderDetail.productos.push(objProd);

                    //Modificando totales
                    $scope.orderDetail.subtotal+= (objProd.precio * objProd.cantidad);
                    $scope.orderDetail.total+= (objProd.precio * objProd.cantidad);
                    if (!$scope.$$phase) $scope.$apply();
                } 
            }
        }
        $scope.countCaracterSearch = 0;
        $scope.msgRespSearchProd = "";
        $scope.textSearchProductOrder = "";
        $scope.objSearchResult = [];
        $("#modalSearchProd").modal("hide");
        if (!$scope.$$phase) $scope.$apply();
    }

    //agregar producto a granel
    $scope.addProdGranel = function(obj){
        $scope.showBtnReportChange = true;

        let objProd = {
            "idProd": obj.id,
            "nombre": obj.nombre,
            "precio": obj.precioVentaUnidad,
            "cantidad": obj.numProdExistencia,
            "total": (obj.precioVentaUnidad * obj.numProdExistencia),
            "codigoBarras": obj.codigoBarras
        };
        
        let prodInList = false;
        for (let i = 0; i < $scope.orderDetail.productos.length; i++) {
            if($scope.orderDetail.productos[i].idProd == obj.id){
                let objList = $scope.orderDetail.productos[i];
                objList.cantidad += obj.numProdExistencia;
                objList.total += (obj.precioVentaUnidad * obj.numProdExistencia);
                $scope.orderDetail.subtotal+= (obj.precioVentaUnidad * obj.numProdExistencia);
                $scope.orderDetail.total+= (obj.precioVentaUnidad * obj.numProdExistencia);
                prodInList = true;
                break;
            }
        }
        if(!prodInList){
            $scope.orderDetail.productos.push(objProd);
            //Modificando totales
            $scope.totalLoad();
            if (!$scope.$$phase) $scope.$apply();
        }
    }

    //Abrir modal de granel
    $scope.modalGranel = function() {
        $rootScope.blockBackkeyDown = true;
        $rootScope.blockBackkeyDownAccion = 3;
        $("#modal-granel").modal("show").on('hidden.bs.modal', function() {
            $scope.valor_medida = 0;
            $rootScope.blockBackkeyDown = false;
        });
    }

    //Cerrar modal
    $scope.modalGranelClose = function() {
        $scope.productWithGranel = null;
        $("#modal-granel").modal("hide");
    }

    //Cargar modalGranel
    $scope.loadModalGranel = function(producto) {
        $scope.select_medidas = "";
        $scope.valor_medida = "";
        $scope.valorCostoXmedida = "";
        $scope.productWithGranel = angular.copy(producto);
        $scope.imageBulkProduct = producto.path;
        $scope.nameBulkProduct = producto.nombre;
        if (!$scope.$$phase) $scope.$apply(); // try{$scope.$apply();}catch(err){}

        $scope.getUnitsBulkProduct(producto);
    }

    $scope.cambioValorGranel = function(accion) {
        if (accion == "+") {

            if ($scope.valor_medida == "") {
                $("#valor_medida").val(1).change();
            } else {
                $("#valor_medida").val($scope.valor_medida + 1).change();
            }
        } else {
            if ($scope.valor_medida != "" && $scope.valor_medida > 0)
                $("#valor_medida").val($scope.valor_medida - 1).change();
        }
        if (!$scope.$$phase) $scope.$apply();
        navigator.vibrate(30);
    }

    $scope.changeGranelValue = function() {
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
                $scope.messageShow(" <strong>¡Alerta!</strong> El precio de Venta del producto es 0. Modifica su precio en tu Inventario.");
            }

        } else {
            //console.log("$scope.changeGranelValue: Change ELSE");
        }
    }

    $scope.agregarProductoVentaGranel = function(restar, origen) {
        if ($scope.productWithGranel != null) {
            if ($scope.valorCostoXmedida == "" || $scope.valorCostoXmedida == 0) {
                $scope.messageShow(" <strong>¡Ups!</strong> El Total no puede ser $0");
            } else if ($rootScope.numberValidate($scope.valorCostoXmedida, true, false)) {
                $scope.messageShow(" <strong>¡Ups!</strong> El Total no es una cantidad valida");
            } else {
                for (var i = 0; i < $scope.units.length; i++) {
                    if ($scope.units[i].cantidad == 1) {
                        $scope.productInfoGranel.infoInventary = $scope.units[i];
                        break;
                    }
                }
                if (!$scope.productInfoGranel.infoInventary && ($scope.productWithGranel.isAgranel == true || $scope.productWithGranel.isAgranel == "true")) {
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
                if ($scope.productWithGranel.isAgranel == true || $scope.productWithGranel.isAgranel == "true") {
                    $scope.productWithGranel.descriptionGranel = parseFloat($scope.productWithGranel.numProdExistencia).toFixed(2) + " " + $scope.productInfoGranel.infoInventary.nombre;
                    $scope.productWithGranel.rId = $scope.productInfoGranel.infoInventary.relationalId;
                    $scope.productWithGranel.profit = $scope.productWithGranel.profit * $scope.productInfoGranel.quantityGranel * $scope.productWithGranel.numProdExistencia;
                }

                $scope.productWithGranel.stockDescount = $scope.productInfoGranel.stockDescount;
                $scope.productWithGranel.precioCompra = $scope.productWithGranel.precioCompra * $scope.productInfoGranel.quantityGranel * $scope.productWithGranel.numProdExistencia;
                //Se envia toda la info de Granel
                if ($scope.productWithGranel.isAgranel == true || $scope.productWithGranel.isAgranel == "true") {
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
                
                $scope.addProdGranel($scope.productWithGranel);
                $scope.productWithGranel = null;
                $scope.modalGranelClose();
            }
        }
    }

    //Obtener las unidades del producto
    $scope.getUnitsBulkProduct = function(prod) {
        var idProd = prod.id;
        var unidadMedida = prod.idUnidadDeMedida;
        if (dbSql != null) {
            $scope.units = [];
            var arrayData = [idProd];


            var functionSuccess = function(tx, rs) {
                if (rs.rows.length > 0) {
                    var bndSeleccionarMultiploUno = false;
                    for (var i = 0; i < rs.rows.length; i++) {
                        if (rs.rows.item(i).cantidad == 1) bndSeleccionarMultiploUno = true;

                        $scope.units.push(rs.rows.item(i));
                    }
                    if (!$scope.$$phase) $scope.$apply(); // try{$scope.$apply();}catch(err){}

                    if (bndSeleccionarMultiploUno){
                        setTimeout(function() {
                            $('#modal-granel #detail_product_unit').val("1").change();
                        }, 350);
                    }

                } else {
                    var arrayData = [idProd,unidadMedida];
                    var functionSuccess2 = function(tx, rs) {
                        if (rs.rows.length > 0) {
                            var bndSeleccionarMultiploUno = false;
                            for (var i = 0; i < rs.rows.length; i++) {
                                if (rs.rows.item(i).cantidad == 1) bndSeleccionarMultiploUno = true;

                                $scope.units.push(rs.rows.item(i));
                            }
                            if (!$scope.$$phase) $scope.$apply(); // try{$scope.$apply();}catch(err){}

                            if (bndSeleccionarMultiploUno){
                                setTimeout(function() {
                                    $('#modal-granel #detail_product_unit').val("1").change();
                                }, 350);
                            }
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
    $scope.getUnits = function(bndByFilter = false) {
        if (dbSql != null) {
            $scope.units = [];
            var arrayColumns = ["*"];
            var condition = "";
            if(bndByFilter)
              condition="unb = 1";

            var arrayData = [];
            var functionSuccess = function(tx, rs) {
                for (var i = 0; i < rs.rows.length; i++) {
                    $scope.units.push(rs.rows.item(i));
                }
                if (!$scope.$$phase) $scope.$apply(); // try{$scope.$apply();}catch(err){}
            };

            dbSql.selectRows("tb_unidad_medida", arrayColumns, condition, arrayData, functionSuccess);


        }
    }

    /*Control de imagenes*/
	 //Dos funciones para el control de imagenes
	//Función para controlar load de la imagen del producto
    $scope.imgProdReady = function(elementProd){
        let index = elementProd.getAttribute("indexProd");
        $(".loadItemProd_"+index).addClass("hide");
        $(".imgProd_"+index).removeClass("hide");
    }
    //Función para poner nombre del producto
    $scope.imgProdError = function(elementProd){
        let index = elementProd.getAttribute("indexProd");
        $(".imgProd_"+index).addClass("hide");
        $(".nameProd_"+index).removeClass("hide");
        $(".loadItemProd_"+index).addClass("hide");
	}

    //Función para contactar tienda por Whatsapp
    $scope.whatsAppHelp = function()
    {
        if($scope.orderDetail && $scope.orderDetail.celularCliente){
            let messageToShare = "Buen día "+$scope.orderDetail.nombreCliente+"!";
            navigator.app.loadUrl("https://api.whatsapp.com/send?l=pt_br&phone=521"+$scope.orderDetail.celularCliente+"&text="+messageToShare,{ openExternal:true });
        }else{
            $scope.messageShow("<Strong>¡Error!</Strong> No se tiene el numero de celular del tendero.");
        }
    }
   
    //Remover producto desde la lista
    $scope.removeProdBook = function(index)
    {
        $scope.showBtnReportChange = true;
        let producto             = $scope.orderDetail.productos[index];
        $scope.orderDetail.subtotal-= (producto.precio * producto.cantidad);
        $scope.orderDetail.total-= (producto.precio * producto.cantidad);
        $scope.orderDetail.productos.splice(index, 1);
        if (!$scope.$$phase) $scope.$apply();

    }
    //Sumar o restar productos desde la lista
    $scope.addOrSubtractProd = function(index, sumar)
    {   
        $scope.showBtnReportChange = true;
        let producto = $scope.orderDetail.productos[index];
        if(producto.granel){
            // valor de modificación para granel
            let valorModificableGranel = 0.250;
            if(sumar){
                producto.cantidad = producto.cantidad + valorModificableGranel;
                $scope.orderDetail.total += producto.precio * valorModificableGranel;
                $scope.orderDetail.subtotal += producto.precio * valorModificableGranel;
            }else{
                if(producto.cantidad > valorModificableGranel){
                    producto.cantidad = producto.cantidad - valorModificableGranel;
                    $scope.orderDetail.total -= producto.precio * valorModificableGranel;
                    $scope.orderDetail.subtotal -= producto.precio * valorModificableGranel;
                }else{
                    navigator.vibrate(50);
                }
            }
        }else{
            if(sumar){
                producto.cantidad++; 
                $scope.orderDetail.total += producto.precio;
                $scope.orderDetail.subtotal += producto.precio;
            }else{
                if(producto.cantidad>1){
                    producto.cantidad--;
                    $scope.orderDetail.total -= producto.precio;
                    $scope.orderDetail.subtotal -= producto.precio;
                }else{
                    navigator.vibrate(50);
                }
            }
        }
    }
    $scope.totalInputLoad = function(prod) {
        $scope.showBtnReportChange = true;
        if (prod.cantidad == "") {
            prod.cantidad = 0;
        }
        $scope.totalLoad();
    }


    $scope.totalLoad = function() {
        if($scope.orderDetail && $scope.orderDetail.productos && $scope.orderDetail.productos.length>0){
            $scope.orderDetail.total = $scope.orderDetail.productos.map(item => (item.precio * item.cantidad)).reduce((prev, next) => prev + next) + $scope.orderDetail.costoEnvio;
            $scope.orderDetail.subtotal = $scope.orderDetail.productos.map(item => (item.precio * item.cantidad)).reduce((prev, next) => prev + next);
        }else{
            $scope.orderDetail.total = $scope.orderDetail.costoEnvio;
            $scope.orderDetail.subtotal = 0;
        }
    }

    //Función para mostrar confirmación de pedido
    $scope.confirmOrder = function(){
        //ToDo: Reportar cambios
        $("#confirmacionModal").modal("show");
    }
    //Función para reportar cambios
    $scope.modalConfirmChangeOrder = function(){
        $("#confirmChangeModal").modal("show");
    }

    $scope.confirmChangeOrder = function(){
        if($scope.orderDetail && $scope.orderDetail.idPedido){

            var functionErrorService = function(err){
                $('#modalLoadingPedidos').modal('hide');
                $scope.messageShow(err);
            }
            $(".download_text").html( "Enviando cambios del pedido." );
            $('#modalLoadingPedidos').modal('show');
            $serviceOrder.updateOrder($scope.orderDetail, 3).then(
                function (objService) {
                    if(objService && objService == "OK"){
                        $('#modalLoadingPedidos').modal('hide');
                        $("#confirmChangeModal").modal("hide");
                        $scope.closeDetails();
                    } else {
                        functionErrorService("Respuesta inesperada del servicio.");
                    }
                },
                functionErrorService
            ).catch(functionErrorService);
            
        }else{
            $('#modalLoadingPedidos').modal('hide');
            $scope.messageShow("Error, no fue posible obtener el pedido que desea cancelar");
        }

        //ToDo: Reportar cambios
        // $scope.orderList[$scope.orderDetail.idx].status = "en confirmación";//Despues remover, solo simula el cambio de estatus
        // $("#confirmChangeModal").modal("show");
        // $scope.closeDetails();
    }

    //Función para enviar la dirección del pedido
    $scope.sendAddressOrder = function(){
        //ToDo: Compartir dirección del pedido y Marcar pedido como en envio
        $scope.sendOrderConfirm();
    }

    //Función para mostrar la dirección del pedido
    $scope.showModalAddress = function(ord){
        $scope.orderLocation = ord;
        $scope.showSharedAddress = false;
        $("#direccionModal")
        .on('shown.bs.modal', function () {
            $scope.loadPositionDevice(ord);
        })
        .on('hidden.bs.modal', function (e) {
            $scope.orderLocation = {};
            $("#addAddressModal").off(); 
        }).modal("show");
    }

    /**
     * MAPA
     */

    //Función para cargar Mapa
    $scope.loadPositionDevice = function(ord)
    {
        $( ".download_text" ).html( "Cargando Mapa ..." );
        $('#modalLoadingPedidos').modal('show');
        $geolocation.getCurrentPosition({maximumAge: 20000, timeout: 20000, enableHighAccuracy: true}).then(function(location) {
            $scope.initMapNewAddress(ord.latitud,ord.longitud, true);
            $('#modalLoadingPedidos').modal('hide');
		},
        function(error){
            $('#modalLoadingPedidos').modal('hide');
        });
        
    }

    //Función para iniciar Mapa de nueva dirección
    $scope.initMapNewAddress = function(initialLat = 19.4326077, initialLong = -99.133208)
    {
         var latlng = new google.maps.LatLng(initialLat, initialLong);
         var options = {
             zoom: 16,
             center: latlng,
             mapTypeId: google.maps.MapTypeId.ROADMAP,
             zoomControl: false,
             mapTypeControl: false,
             scaleControl: false,
             streetViewControl: false,
             rotateControl: false
         };
     
         map = new google.maps.Map(document.getElementById("mapNewAddress"), options);
     
         geocoder = new google.maps.Geocoder();
     
         marker = new google.maps.Marker({
             map: map,
             draggable: false,
             position: latlng
         });
    }

    //Función para marcar pedido como en envio
    $scope.sendOrderConfirm = function(){
        if($scope.orderDetail && $scope.orderDetail.idPedido){

            var functionErrorService = function(err){
                $('#modalLoadingPedidos').modal('hide');
                $scope.messageShow(err);
            }
                        

            $(".download_text").html( "Guardando pedido." );
            $('#modalLoadingPedidos').modal('show');
            $serviceOrder.updateOrder($scope.orderDetail, $scope.orderDetail.idStatus).then(
                function (objService) {
                    if(objService && objService == "OK"){
                            //Cambiando estatus en reparto (5)
                            $(".download_text").html( "Pedido en reparto." );
                            $serviceOrder.changeStatusOrder($scope.orderDetail.idPedido, 5, $scope.orderDetail.idTipoPago).then(
                                function (objService) {
                                    if(objService && objService == "OK"){
                                        $('#modalLoadingPedidos').modal('hide');
                                        $("#confirmacionModal").modal("hide");
                                        $scope.closeDetails();
                                        $scope.messageShow("Pedido - En reparto");
                                    } else {
                                        functionErrorService("Respuesta inesperada del servicio.");
                                    }
                                },
                                functionErrorService
                            ).catch(functionErrorService);

                    } else {
                        functionErrorService("Respuesta inesperada del servicio.");
                    }
                },
                functionErrorService
            ).catch(functionErrorService);
            
        }else{
            $('#modalLoadingPedidos').modal('hide');
            $scope.messageShow("Error, no fue posible obtener el pedido que desea enviar");
        }
        
    }

    //Función para mostrar formas de pago
    $scope.showPayment = function(ord, idx){
        $scope.orderDetail = ord;
        $scope.orderDetail.idx = idx;
        if($scope.configurationObj.qPay || $scope.configurationObj.fiado){
            $("#showTypePyments").modal("show");
        }else{
            $scope.amountCalculator = 0;
            $scope.efectivoCambio = 0;
            $("#showPymentsEffective").modal("show");
        }
    }
    //Función pago con efectivo
    $scope.effectiveMethodPayment = function(){
        if($scope.orderDetail.idTipoPago != 1){
            var functionErrorService = function(err){
                $('#modalLoadingPedidos').modal('hide');
                $scope.messageShow(err);
            }
            $(".download_text").html( "Cambiando forma de pago a efectivo.");
            $('#modalLoadingPedidos').modal('show');
            $serviceOrder.changeStatusOrder($scope.orderDetail.idPedido, $scope.orderDetail.idStatus, 1).then(
                function (objService) {
                    if(objService && objService == "OK"){
                        $scope.orderList[$scope.orderDetail.idx].idTipoPago = 1;
                        $('#modalLoadingPedidos').modal('hide');
                        $scope.amountCalculator = 0;
                        $("#showPymentsEffective").modal("show");
                        $("#showTypePyments").modal("hide");
                    } else {
                        functionErrorService("Respuesta inesperada del servicio.");
                    }
                },
                functionErrorService
            ).catch(functionErrorService);
        }else{
            $scope.amountCalculator = 0;
            $("#showPymentsEffective").modal("show");
            $("#showTypePyments").modal("hide");
        }
    }

    //Controles de la calculadora
    $scope.changeValueCalculator = function(n){
        // $scope.amountCalculator = parseFloat(String($scope.amountCalculator) + value);
        if (n == '.') {
            if ($scope.amountCalculator != '.') {
                $scope.amountCalculator = String($scope.amountCalculator) + n;
                $scope.calcularCambio();
            }
        } else {
            $scope.amountCalculator = String($scope.amountCalculator) + n;
            $scope.calcularCambio();
        }
    }

    $scope.changeValueCalculatorDelete = function(){
        $scope.amountCalculator = $scope.amountCalculator.substring(0, $scope.amountCalculator.length - 1);
        $scope.calcularCambio();
    }

    $scope.efectivoCambio = 0;
    $scope.calcularCambio = function(){
        // $scope.efectivoCambio
        
        $scope.efectivoCambio = $scope.amountCalculator - $scope.orderDetail.total;

        if ($scope.efectivoCambio < 0 || isNaN($scope.efectivoCambio)) {
            $(".totalCambio").addClass("text-danger").removeClass("text-success");
            if (isNaN($scope.efectivoCambio)) {
                $scope.efectivoResultado = $scope.efectivoCambio;
            } else {
                $scope.efectivoCambio *= -1;
                $scope.efectivoResultado = "-$" + (parseFloat($scope.efectivoCambio));
            }
        } else {
            $(".totalCambio").addClass("text-success").removeClass("text-danger");
            $scope.efectivoResultado = "$" + (parseFloat($scope.efectivoCambio).toFixed(2));
        }
    }

    $scope.saveSaleEfective = function(){
        $scope.tipoCierre = 1;
        $scope.procesoQpay = false;
        if (!$rootScope.$$phase) $rootScope.$apply();
        if ($scope.orderDetail.total <= $scope.amountCalculator) {
            $("#showPymentsEffective").modal("hide");
            $rootScope.blockBackkeyDown = false;
            $scope.createTicket("Efectivo", angular.copy($scope.efectivoCambio), $scope.amountCalculator);
            $scope.efectivoCambio = 0;
        } else {
            $scope.messageShow("Monto invalido");
        }
    }

    /**
     * Pago con tarjeta
     */
    $scope.lectorExterno = {};
    $scope.showSelectedDevices = function(typeLector){
        $scope.lectorExterno = {};
        var reloadDevicesQPay = function(){
            $("#showTypePyments").modal("hide");
            var itemQPayID = 1;//Cambiar por ID del catalogo QPay
            if(typeLector.id == itemQPayID){
                $("#modalCargaDispositivos").modal("show");
                $scope.pagoConTarjetaAceptado(true);
            }else{
                $scope.lectorExterno.lector = typeLector;
                //para solicitar codigo de autorización de pago con lector externo
                $("#modal-autoTarjectExtern").modal("show");
            }
        }
        if($scope.orderDetail.idTipoPago != 2){
            var functionErrorService = function(err){
                $('#modalLoadingPedidos').modal('hide');
                $scope.messageShow(err);
            }
            $(".download_text").html("Cambiando forma de pago a tarjeta.");
            $('#modalLoadingPedidos').modal('show');
            $serviceOrder.changeStatusOrder($scope.orderDetail.idPedido, $scope.orderDetail.idStatus, 2).then(
                function (objService) {
                    if (objService && objService == "OK") {
                        $scope.orderList[$scope.orderDetail.idx].idTipoPago = 2;
                        $('#modalLoadingPedidos').modal('hide');
                        reloadDevicesQPay();
                    } else {
                        functionErrorService("Respuesta inesperada del servicio.");
                    }
                },
                functionErrorService
            ).catch(functionErrorService);
        } else {
            reloadDevicesQPay();
        }
    }

    /**
     * Función para realizar pago de tarjeta externa
     */

    $scope.saveSaleTarjectExtern = function(){
        if($scope.lectorExterno && $scope.lectorExterno.auth && $scope.lectorExterno.auth != '' && $scope.lectorExterno.auth != null){
            $scope.tipoCierre = 2;
            $scope.procesoQpay = false;
            $scope.infoSale.showCambio = true;
            $('#modal-autoTarjectExtern').modal('hide');
            if ($scope.orderDetail && $scope.orderDetail.total) {
                $scope.createTicket("cobroLectorExterno", 0, $scope.orderDetail.total);
            } else {
                $scope.messageShow("Monto invalido");
            }
        }else{
            $scope.messageShow("Ingresa un codigo de autorización de tu transacción");
        }
    }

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

    /***********************************************************************
       * Funciones generales Qpay
       ***********************************************************************
       * Qui estan las funciones generales que se utilizan por Qpay
       ***********************************************************************/
  
    $scope.parseaProductosParaEnviar = function() {
        var productos = $scope.descripcionProductosQpay;
        var arrayProductos = [];
        for (i = 0; i < productos.length; i++) {
            var producto = productos[i];
            var cantidad = 0;
            var precioUnitario = 0;

            if (producto.isAgranel == "false" || producto.isAgranel == false) {
                cantidad = producto.piezas;
                precioUnitario = (producto.totalComisionTarjeta / producto.piezas).toFixed(2);
            } else {
                cantidad = producto.descriptionGranel;
                precioUnitario = (producto.totalComisionTarjeta / producto.compradoGranel).toFixed(2);
            }

            var objProducto = {
                descripcion: producto.nombre,
                cantidad: cantidad,
                precioUnitario: precioUnitario,
                importe: (producto.totalComisionTarjeta).toFixed(2)
            }
            arrayProductos.push(objProducto);
        }
        $scope.arregloProductosQpay = arrayProductos;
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
            "type": "PPT",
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
        var montoTotalQPay = parseFloat(totalTransaccion);
        var subtotal = montoTotalQPay * 25 / 29;
        subtotal = parseFloat(subtotal.toFixed(2));
        var iva = montoTotalQPay - subtotal;
        objDetallePedido.descuento = totalDescuento;
        objDetallePedido.iva = iva.toFixed(2);
        objDetallePedido.subtotal = subtotal;
        objDetallePedido.total = montoTotalQPay.toFixed(2);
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

    $scope.errorCallbackSaveQpay = function() {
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

    $scope.encriptarThreadSuccess = function(contenidoEncriptado) {
        var requestService = {
            "request": {
                "param": $scope.paramQpayService,
                "cont": contenidoEncriptado,
                "@xmlns": "http://xml.netbeans.org/schema/genericEntranceSchema"
            }
        };
        servicioPOSTMovil(JSON.stringify(requestService), $scope.servicioPOSTMovilSuccess, $scope.errorCallbackSaveQpay, "Pago de Servicios");
    };

    $scope.servicioPOSTMovilSuccess = function(res) {
        if(res && res.response && res.response.error){
            $scope.errorCallbackDesencriptarQpay();
        }else{
            desencriptarThread(res.response.msg, $scope.desencriptarThreadSuccess, $scope.errorCallbackDesencriptarQpay, null, null, infoService.key);
        }
    };

    $scope.errorCallbackDesencriptarQpay = function() {
        var objQpay = {
            type: "transaccionQpay",
            timestamp: 0,
            object: JSON.stringify($scope.transaccionQpayDB)
        };
        dbSql.insertRow("Synchronization", objQpay, $scope.sincronizacionDblocal);
        $scope.sincronizacionDblocal();
        $scope.finalizaSaveGuardadoVentaQpay();
    };

    $scope.desencriptarThreadSuccess = function(res) {
        var transaccion = JSON.parse(res).Transaccion;
        if (typeof transaccion != "undefined" && transaccion.versionComisiones != versionComisiones) {
            //console.log("value variable versionComisiones: ", versionComisiones);
            versionComisiones = transaccion.versionComisiones;
            datasTest = {
                versionComisiones: versionComisiones
            };
            var fchangeVersion = function() {
                console.log("SECCESS cambio de version");
            }
            dbSql.updateRows("VersionInformation", datasTest, [], [], fchangeVersion);
            //console.log("change variable versionComisiones: ", versionComisiones);
            $scope.guardarTransaccionEnVm();
        } else {
            var transaccion = JSON.parse(res).ListaTransacciones;
            $scope.transaccionesServicioVMQpay = transaccion;

            var transaccionesServicioVMQpayArray = null;
            if(Array.isArray($scope.transaccionesServicioVMQpay.TransaccionQPay))
              transaccionesServicioVMQpayArray = $scope.transaccionesServicioVMQpay.TransaccionQPay;
            else
              transaccionesServicioVMQpayArray = new Array($scope.transaccionesServicioVMQpay.TransaccionQPay);

            if(!transaccionesServicioVMQpayArray[0].guardada){
              var objQpay = {
                type: "transaccionQpay",
                timestamp: 0,
                object: JSON.stringify($scope.transaccionQpayDB)
              };
              dbSql.insertRow("Synchronization", objQpay, $scope.sincronizacionDblocal,$scope.sincronizacionDblocal);
            }
            // $scope.sincronizacionDblocal();
            $scope.finalizaSaveGuardadoVentaQpay();

        }
    };

    $scope.finalizaSaveGuardadoVentaQpay = function() {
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

    $scope.sincronizacionDblocal = function() {
        var arrayColumns = ["*"];
        var condition = "type = ? LIMIT 30";
        var arrayData = ['transaccionQpay'];
        dbSql.selectRows("Synchronization", arrayColumns, condition, arrayData, $scope.selectRowsSuccess);
    };

    $scope.selectRowsSuccess = function(fx, res) {
        console.log('RES ', res);
    };

    $scope.envioComprobanteQPay = function(data, correoQPay) {
        var obj = {

            'tipoEnvio': 1,
            'modulo': 'Ventas VM TC',
            'fechaEnvio': $scope.formatDate(new Date(), "yyyy-mm-dd hh:mm:ss"),
            'status': 1,
            'info': JSON.stringify(data),
            'claveFormato': data.aid !== "" ? 'QpayEP':'QPAYEPBanda',
            'referencia': correoQPay,
            'idTienda': String(idTienda),
            'movilId': infoService.idUsuarioOrigen,
        };
        //console.log("Objeto Envio QPay:", obj);
        var newKeyServicios = firebase.database().ref("envioMensajeria").push().key;
        firebase.database().ref("envioMensajeria/" + newKeyServicios).set(obj);
    }

    /*
    * Funcion para verificar el dispositivo y generar el cobro con tarjeta, TPV, WPOS o Movil
    */

    $scope.pagoConTarjetaAceptado = function(isQpay, isBullpocket) {
        if ($rootScope.networkStatusConnection) {
            if(isQpay){
                $( ".download_text" ).html( "Obteniendo el detalle del pedido ..." );
                $('#modalLoadingPedidos').modal('show');
                $scope.getDetailOrderActive($scope.orderDetail, true)
                .then(function(arrayObject){
                    if(arrayObject){
                            $scope.orderDetail = arrayObject;
                            $scope.procesoQpay = true;
                            $scope.pagoEnSmartphone();
                    }else{
                        $('#modalLoadingPedidos').modal('hide');
                        objectParams.numError = 1; objectParams.description = "No se encontro el pedido";
                        deferred.reject(objectParams);
                        return deferred.promise;
                        // $scope.messageShow("No se encontro el pedido");
                    }
                })
                .catch(function (error) {
                    $('#modalLoadingPedidos').modal('hide');
                    objectParams.numError = 1; objectParams.description = error;
                    deferred.reject(objectParams);
                    return deferred.promise;
                    // $scope.messageShow(error);
                });

            }else if(isBullpocket){
                //ToDo
            }
        } else {
            $scope.messageShow(" <strong>Favor de verificar su conexión a internet</strong>");
        }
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
        $scope.messageShow(" <strong>¡Ups!</strong> " + err);
        if (errorConectividadQpay > -1)
            $('#modalPagoTDCqPay').modal('hide');
    };

    /***********************************************************************
       * Funciones de Qpay
       ************************************************************************
       * Aqui se encuentran las funciones y callbacks de qPay
       ***********************************************************************/

    $scope.mensajesTransaccion = function(res) {
        $('#mensajesTDCProcessqPay').html('');
        $('#mensajesTDCProcessqPay').html(res);

        if (res == 'Inserte/Deslice tarjeta' && $scope.contadorIntentosQpay >= 3) {
            $('#mensajesTDCProcessqPay').html('Deslice tarjeta');
        }

        if(res=="Realizando reversa"){
            $('#mensajesTDCProcessqPay').html('Se canceló la operación por retirar la tarjeta.');
        }

        if (res == "Batería baja")
            return $scope.messageShow("<strong>Bateria del lector baja</strong>");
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

    $scope.pagoEnSmartphone = function () {
        $scope.contadorIntentosQpay = 0;
        $(".download_text").html("Buscando dispositivos bluetooth");
        $('#modalLoadingPedidos').modal('show');
        qPayVM.qpayInitListenerDesconectDevice($scope.dispositivoDesconectado, $scope.errorCallback);
        qPayVM.qpayMethods([{
            'ambiente': qpayEnvironment,
            'conexionUSB': false
        }], 'initEnvironment', $scope.mensajesTransaccion, $scope.errorCallback);
        if ($rootScope.dispositivoQpayConectado)
            return $scope.leerTarjetaDeCreditoQpay();

        qPayVM.qpayMethods([{}], 'qpObtenDispositivos', $scope.callbackMuestraDispositivos, $scope.errorCallback);
    };

    $scope.callbackMuestraDispositivos = function(res) {
        $scope.checkBluetooth = false;
        $scope.dispositivosEncontrados = [];
        let cont = 0;
        let dispostivos = JSON.parse(res);
        if(dispostivos && dispostivos.length > 0){
            dispostivos.forEach(function(disp){
                cont++;
                let dispositivo = {
                    "id": cont,
                    "name":disp
                }
                $scope.dispositivosEncontrados.push(dispositivo);
            });
        }
         
        $timeout(function() {
            $('#modalLoadingPedidos').modal('hide');
            $('#modalCargaDispositivos').modal('show');
        }, 1500);
    };

    $scope.agregarCerosIzq = function(number, length) {
  
        var my_string = '' + number;
        while (my_string.length < length) {
            my_string = '0' + my_string;
        }

        return my_string;

    }

    $scope.transaccionQpayEnProceso=false;
    if (!$scope.$$phase) $scope.$apply();
    localStorage.setItem("transaccionQpayEnProceso","false");
    //bandera boton back 0 es false
    $rootScope.blockBackkeyDownImportant = false;
    $scope.leerTarjetaDeCreditoQpay = function() {
        if($scope.transaccionQpayEnProceso){
            return;
        }
        $scope.transaccionQpayEnProceso=true;
        if (!$scope.$$phase) $scope.$apply();
        localStorage.setItem("transaccionQpayEnProceso","true");
        $('#modalLoadingPedidos').modal('hide');

        timeoutTDC = $timeout(function() {
            var sale;
            var total;
            var com;
            var subTotal;
            var amount;

            sale = $scope.orderDetail.productos;
            total = $scope.orderDetail.total;

            $scope.totalOfertaTicket = 0;
            $scope.descripcionProductosQpay = $scope.creaArregloProductosQpay(sale);
            amount = total;
            
            $('#modalLoadingPedidos').modal('hide');
            //Quitar comisiones ya que hay sobreprecio 
            var com = $scope.consultaComision(total);
            subTotal = total;
            $scope.subtotalQpay = subTotal.toString();
            //banderas para bloquear boton back y validación para no abrirla dos veces
            if(!$('#modalPagoTDCqPay').hasClass("in")){
            $rootScope.blockBackkeyDownImportant = true;
            $('#modalPagoTDCqPay').modal({
                backdrop: 'static',
                keyboard: false
            }).on('hidden.bs.modal', function() {
                $scope.contadorIntentosQpay = 0;
                if($rootScope.isTPV || $rootScope.isGhia)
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
            if($scope.bndshowPagar){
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
            }else{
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
        }, 200);
    };

    $scope.reintentarTransaccion = function() {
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


    $scope.creaArregloProductosQpay = function(sale) {
        var arrVenta = [];
        for (i = 0; i < sale.length; i++) {
            var item = sale[i];
            var objArrVenta = {
                nombre: item.nombre,
                piezas: item.cantidad,
                precio: item.precio,
                total: item.total
            };
            arrVenta.push(objArrVenta);
        };
        return arrVenta;
    };

    $scope.consultaComision = function(total) {
        var condicionCliente = $scope.condicionCliente;
        var comisionCliente = $scope.comisionCliente;
        var porcentajeComison = $scope.porcentajeComison;
        if (total < condicionCliente) {
            com = comisionCliente;
        } else {
            com = total * (porcentajeComison / 100);
        }
        com = (isNaN(com)) ? 0.00 : parseFloat(com).toFixed(2);
        //Se quita comision por el sobreprecio los productos
        return 0;//parseFloat(com);
    };

    /**
       * Funcion para cargar comisiones en los scope de pago con TDC (SALES)
       * @author oreyes
       * @since 24/05/2017
       *
    */
    $scope.cargarComisiones = function() {
        if ($rootScope.comisionesDeVentas) {
            $scope.condicionCliente = $rootScope.comisionesDeVentas.condicionCliente;
            $scope.comisionCliente = $rootScope.comisionesDeVentas.comisionCliente;
            $scope.porcentajeComison = $rootScope.comisionesDeVentas.porcentajeComison;
            $scope.proveedorTDCTPV = $rootScope.proveedorDeVentas;
            $scope.versionComisiones = $rootScope.versionComisiones;
        }
    };

    /***********************************************************************
     * Funciones listeners Qpay
     ***********************************************************************
     * Aqui encontramos las funciones que escucha lo que regresan las
     * funciones de Qpay
    ***********************************************************************/

    $scope.dispositivoDesconectado = function(res) {
        $('#modalPagoTDCqPay').modal('hide');
        $scope.desconectarQpay();
        $scope.messageShow(res);
    };

    $scope.desconectarQpay = function() {
        $scope.isQpay = false;
        $scope.transaccionQpayEnProceso=false;
        if (!$scope.$$phase) $scope.$apply();
        localStorage.setItem("transaccionQpayEnProceso","false");


        $rootScope.dispositivoQpayConectado = false;
        $scope.procesoQpay = false;
        qPayVM.qpayMethods(null, 'qpDetenerEscaneo');

        // if(!$rootScope.isTPV){
            qPayVM.qpayMethods(null, 'qpDesconectaDispositivo');
        // }
        $('#modalPagoTDCqPay').modal('hide');
    }

    $scope.seleccionarDispositivo = function(dispositivo) {
        $('#modalLoadingPedidos').modal('show');
        $(".download_text").html("Conectando dispositivo bluetooth");
        $scope.idDispositivo = dispositivo;
        var dispSeleccionado = $scope.dispositivosEncontrados.indexOf($scope.idDispositivo);
        qPayVM.qpayMethods([{
            'device': dispSeleccionado
        }], 'qpConectaDispositivo', $scope.callBackDispositivoConectado, function(err) {
          $scope.errorCallback(err);
          $('#modalLoadingPedidos').modal('hide');
          $(".download_text").html("Actualizando Información");
        });
        $('#modalCargaDispositivos').modal('hide');
    };

    $scope.callBackDispositivoConectado = function(res) {
        $rootScope.dispositivoQpayConectado = true;
        $scope.checkBluetooth = true;
        $('#modalLoadingPedidos').modal('hide');
        $scope.messageShow("<strong>" + res + "</strong>");
        $scope.bndshowPagar = true;
        $scope.qpayServiceRealizaTransaccion = {};
        $scope.leerTarjetaDeCreditoQpay();
    };

    $scope.showBtnAceptQPay = true;

    $scope.btnIniciaRealizaTransaccion = function(){
        // $("#modalPagoTDCqPay").modal("hide");
        // $("#confirmPaymentEffectiveModal").modal("show");
        $scope.bndshowPagar = false;
        qPayVM.qpayMethods($scope.qpayServiceRealizaTransaccion.param,$scope.qpayServiceRealizaTransaccion.metodoQpay, $scope.callBackRealizaTransaccion, $scope.errorCallback);
        $scope.qpayServiceRealizaTransaccion = {};
    }

    $scope.callBackRealizaTransaccion = function(res) {
        objTDC = JSON.parse(res);
        if (objTDC.CodigoTransaccion != "10000")
          return $scope.errorCallback(objTDC.DescripcionCodigo);

        $scope.imagenFirma="";
        $scope.correoClienteEnvioVoucher="";
        $scope.transaccionQpay = {};
        $scope.transaccionQpayEnProceso=false;

        localStorage.setItem("transaccionQpayEnProceso","false");

        stopProgress = true;
        $scope.transaccionQpay = objTDC;
        if (!$scope.$$phase) $scope.$apply();
        $scope.messageShow("<strong>" + objTDC.DescripcionCodigo + "</strong>");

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
        if($rootScope.isTPV || $rootScope.isGhia || $rootScope.isTPVSmartPOS){
          $('#modalPagoTDCqPay').modal('hide');
          $scope.modalQpay = true;
          $scope.closeSaleTDC();
        }else if(($scope.transaccionQpay && $scope.transaccionQpay.CVM == "AUTORIZADO_MEDIANTE_FIRMA_ELECTRONICA") || parseFloat($scope.ticketInfo.Monto) <= $scope.montoQPS){
          $('#modalPagoTDCqPay').modal('hide');
          $scope.modalQpay = true;
          $scope.validacionEnvioDeVoucher();
        }else{
          $scope.loadImageCanvasWithWatermark(objTDC.CodigoAprobacion, objTDC.FechaTransaccion+" "+objTDC.HoraTransaccion,$scope.ticketInfo.NombreAfiliacion);
          $scope.createSign();
        }

    };

    $scope.validacionEnvioDeVoucher = function() {
        $('#modalValidacionEnvioVoucher').modal({
            backdrop: 'static',
            keyboard: false
        }).on('hidden.bs.modal', function() {
            if(($scope.transaccionQpay && $scope.transaccionQpay.CVM == "AUTORIZADO_MEDIANTE_FIRMA_ELECTRONICA") || parseFloat($scope.ticketInfo.Monto) <= $scope.montoQPS)
              $rootScope.blockBackkeyDownImportant = false;
        });
    };

    $scope.validaCorreo = function(email) {
        var re = /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
        return re.test(email);
    };

    $scope.enviarVoucher = function(envioVoucher) {
        $scope.correoClienteEnvioVoucher = $("#correoClienteEnvioVoucher").val();

        if (envioVoucher) {
            if (!$scope.validaCorreo($scope.correoClienteEnvioVoucher)) {
                $("#correoClienteEnvioVoucher").val("");
                return $scope.messageShow("<strong>Error: Favor de poner un correo electrónico válido</strong>");
            }
        } else {
            $scope.correoClienteEnvioVoucher = '';
        }

        $('#modalValidacionEnvioVoucher').modal('hide');
        if(($scope.transaccionQpay && $scope.transaccionQpay.CVM == "AUTORIZADO_MEDIANTE_FIRMA_ELECTRONICA") || parseFloat($scope.ticketInfo.Monto) <= $scope.montoQPS)
            $scope.closeSaleTDC();
        else
            $scope.guardarFirma();
    };

    $scope.guardarFirma = function() {

        $scope.signature = $scope.signaturePad.toDataURL();
        if ($scope.signature) {
            var image = $scope.signature.split(",")[1];
            $scope.imagenFirma = $scope.signature.split(",")[1];
            var imageBase64 = 'iVBORw0KGgoAAAANSUhEUgAAASwAAACWCAYAAABkW7XSAAAEYklEQVR4Xu3UAQkAAAwCwdm/9HI83BLIOdw5AgQIRAQWySkmAQIEzmB5AgIEMgIGK1OVoAQIGCw/QIBARsBgZaoSlAABg+UHCBDICBisTFWCEiBgsPwAAQIZAYOVqUpQAgQMlh8gQCAjYLAyVQlKgIDB8gMECGQEDFamKkEJEDBYfoAAgYyAwcpUJSgBAgbLDxAgkBEwWJmqBCVAwGD5AQIEMgIGK1OVoAQIGCw/QIBARsBgZaoSlAABg+UHCBDICBisTFWCEiBgsPwAAQIZAYOVqUpQAgQMlh8gQCAjYLAyVQlKgIDB8gMECGQEDFamKkEJEDBYfoAAgYyAwcpUJSgBAgbLDxAgkBEwWJmqBCVAwGD5AQIEMgIGK1OVoAQIGCw/QIBARsBgZaoSlAABg+UHCBDICBisTFWCEiBgsPwAAQIZAYOVqUpQAgQMlh8gQCAjYLAyVQlKgIDB8gMECGQEDFamKkEJEDBYfoAAgYyAwcpUJSgBAgbLDxAgkBEwWJmqBCVAwGD5AQIEMgIGK1OVoAQIGCw/QIBARsBgZaoSlAABg+UHCBDICBisTFWCEiBgsPwAAQIZAYOVqUpQAgQMlh8gQCAjYLAyVQlKgIDB8gMECGQEDFamKkEJEDBYfoAAgYyAwcpUJSgBAgbLDxAgkBEwWJmqBCVAwGD5AQIEMgIGK1OVoAQIGCw/QIBARsBgZaoSlAABg+UHCBDICBisTFWCEiBgsPwAAQIZAYOVqUpQAgQMlh8gQCAjYLAyVQlKgIDB8gMECGQEDFamKkEJEDBYfoAAgYyAwcpUJSgBAgbLDxAgkBEwWJmqBCVAwGD5AQIEMgIGK1OVoAQIGCw/QIBARsBgZaoSlAABg+UHCBDICBisTFWCEiBgsPwAAQIZAYOVqUpQAgQMlh8gQCAjYLAyVQlKgIDB8gMECGQEDFamKkEJEDBYfoAAgYyAwcpUJSgBAgbLDxAgkBEwWJmqBCVAwGD5AQIEMgIGK1OVoAQIGCw/QIBARsBgZaoSlAABg+UHCBDICBisTFWCEiBgsPwAAQIZAYOVqUpQAgQMlh8gQCAjYLAyVQlKgIDB8gMECGQEDFamKkEJEDBYfoAAgYyAwcpUJSgBAgbLDxAgkBEwWJmqBCVAwGD5AQIEMgIGK1OVoAQIGCw/QIBARsBgZaoSlAABg+UHCBDICBisTFWCEiBgsPwAAQIZAYOVqUpQAgQMlh8gQCAjYLAyVQlKgIDB8gMECGQEDFamKkEJEDBYfoAAgYyAwcpUJSgBAgbLDxAgkBEwWJmqBCVAwGD5AQIEMgIGK1OVoAQIGCw/QIBARsBgZaoSlAABg+UHCBDICBisTFWCEiBgsPwAAQIZAYOVqUpQAgQMlh8gQCAjYLAyVQlKgIDB8gMECGQEDFamKkEJEDBYfoAAgYyAwcpUJSgBAgbLDxAgkBEwWJmqBCVAwGD5AQIEMgIGK1OVoAQIGCw/QIBARsBgZaoSlACBB1YxAJfjJb2jAAAAAElFTkSuQmCC';
            if (image == imageBase64|| image == $scope.imagenConMarcaDeAguaNulaBase64.split(",")[1])
                return $scope.messageShow(" <strong>Favor de firmar</strong> ");

            $('#modalFirmaCliente').modal('hide');
            $('#modalLoadingPedidos').modal('show');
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

    $scope.base64ToArrayBuffer = function(base64) {
        var raw = window.atob(base64);
        var rawLength = raw.length;
        var array = new Uint8Array(new ArrayBuffer(rawLength));

        for (i = 0; i < rawLength; i++) {
            array[i] = raw.charCodeAt(i);
        }
        return array;
    };

    $scope.borrarFirma = function() {
        $scope.signaturePad.clear();
        var image = new Image();
        // Make sure the image is loaded first otherwise nothing will draw.
        image.src = $scope.imageWatermark;
        image.onload = function(){
          $scope.canvasFirmaCtx.drawImage(image,0,0);
          window.onresize = $scope.resizeCanvas;
          $scope.imagenConMarcaDeAguaNulaBase64 = $scope.signaturePad.toDataURL();
          $scope.resizeCanvas();
        }
    };

    $scope.callBackRegresaFirma = function(res) {
        $scope.closeSaleTDC();
    };

    $scope.errorCallbackRegresaFirma = function(err) {
        $scope.closeSaleTDC();
        $scope.errorCallback(err);
    };

    $scope.createSign = function() {
        $('#modalPagoTDCqPay').modal('hide');

        //banderas para bloquear boton back y validación para no abrirla varias veces
        if(!$('#modalFirmaCliente').hasClass("in")){
          $('#modalFirmaCliente').modal({
            backdrop: 'static',
            keyboard: false
          }).on('hidden.bs.modal', function() {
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

    /**
      * Función para preparar Canvas de la firma de QPay a partir de la respuesta de la transacción
      * @author Alex
      * @since 12/06/2018
      */
    $scope.loadImageCanvasWithWatermark = function(CodigoAprobacion, Fecha, nombreAfiliacion){
        //Preparar marca de Agua
        var c = document.getElementById("watermark");
        var ctx = c.getContext("2d");
        ctx.fillStyle = "#CACACA";
        var image = new Image();
        $scope.imageWatermark = "";
        // Make sure the image is loaded first otherwise nothing will draw.
        image.onload = function(){
            ctx.drawImage(image,0,0);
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
        var aplicateMark = function(){
          //Agregar marca de agua a Canvas de Firma
          $scope.canvasWrapper = document.getElementById("signature-pad");
          $scope.canvasFirma = $scope.canvasWrapper.querySelector("canvas");
          $scope.signaturePad = new SignaturePad($scope.canvasFirma);
          $scope.canvasFirmaCtx = $scope.canvasFirma.getContext("2d");
  
          var image = new Image();
          // Make sure the image is loaded first otherwise nothing will draw.
          image.src = $scope.imageWatermark;
          image.onload = function(){
            $scope.canvasFirmaCtx.drawImage(image,0,0);
            window.onresize = $scope.resizeCanvas;
            $scope.imagenConMarcaDeAguaNulaBase64 = $scope.signaturePad.toDataURL();
            $scope.resizeCanvas();
          }
  
        }
    }

    /***********************************************************************
       * Funciones para firma
       ************************************************************************
       * Aqui se encuentran las funciones que utiliza el plugin para poder
       * capturar la firma
    ***********************************************************************/
  
    $scope.resizeCanvas = function() {
        try{
          canvas = $scope.canvasWrapper.querySelector(".wrapper-de-canvas");
          var ratio = Math.max(window.devicePixelRatio || 1, 1);
  
          canvas.width = canvas.offsetWidth * ratio;
          canvas.height = canvas.offsetHeight * ratio;
        }catch(err){
          console.log("Error en resizeCanvas", err);
        }
    };

    $scope.closeSaleTDC = function () {
        $scope.tipoCierre = 3;

        if (!$scope.startSale) {
            $scope.startSale = true;
            setTimeout(function() {
                if ($scope.startSale == true) $scope.startSale = false;
            }, 3000);
            $scope.infoSale.showCambio = true;
            if ($scope.orderDetail && $scope.orderDetail.total) {
                $scope.createTicket("2", 0, $scope.orderDetail.total);
            } else {
                $scope.messageShow("Error al guardar la venta");
            }
            setTimeout(function() {
                $('#alertModal').modal('hide');
            }, 3000);
        }
    }

    /**
     * Proceso de una venta
     */
    /*
    * Funcion para asignar un ticket a la venta, si aun no lo tiene por ser un servicio. antes era generarVenta
    */

    $scope.idTicketBySale = ""; //Variable para guardar el ticket de la venta
    $scope.createTicket = function (tipoPago, cambio, pago) {
        $scope.validateProductsOnTicket().then(
            function (objectParams) {
                $scope.idTicketBySale = ""; //Variable para guardar el ticket de la venta
                $scope.infoSale.tipoPago = tipoPago;
                $scope.infoSale.cambio = cambio;
                $scope.infoSale.pago = pago;


                var date = new Date();
                $scope.idTicketBySale = date.getTime();

                $scope.ProcesoInternoVenta(); 
            },
            function (objectParams) {
                switch (objectParams.numError) {
                    case 1:// sin productos
                        $scope.messageShow(" <strong>¡Ups!</strong> Al menos debe agregar un producto");
                        break;
                    case 2:// Productos en cero
                        $scope.messageShow(" <strong>¡Ups!</strong> No puedes vender un producto con precio $0.");
                        break;
                }
            });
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
    $scope.validateProductsOnTicket = function () {
        $scope.infoSale = {};
        $scope.infoSale.showCambio = true;
        $scope.infoSale.isService = false;
        $scope.infoSale.preSalesArray = [];
        var deferred = $q.defer();


        $( ".download_text" ).html( "Obteniendo el detalle del pedido ..." );
        $('#modalLoadingPedidos').modal('show');
        $scope.getDetailOrderActive($scope.orderDetail, true)
        .then(function(arrayObject){
            if(arrayObject){
                    $( ".download_text" ).html( "Guardando venta ..." );
                    $scope.orderDetail = arrayObject;
                    


                    var objectParams = {}; //objectParams.numError=;objectParams.description=;objectParams.dataRequired=;
        
                    $scope.selectSales = $scope.orderDetail.productos;                    
                    $scope.infoSale.preSalesArray = angular.copy($scope.orderDetail.productos);
            
                    //Validar que tenga productos la libreta
                    if ($scope.selectSales.length == 0) {
                        objectParams.numError = 1; objectParams.description = "Validar que existan productos";
                        deferred.reject(objectParams);
                        return deferred.promise;
                    }
            
                    $scope.infoSale.conditionQueryProcesoInterno = "inv.id in("; //Variable para las condiciones de el query usado en ProcesoInternoVenta
                    $scope.infoSale.arrayDataIdsQueryProcesoInterno = []; //Variable para los ids del query usado en ProcesoInternoVenta
                    $scope.infoSale.mapObj = new Map(); //TODO: Mapa de ids de productos, ayudara a quitar los productos repetidos por ofertas y paquetes
            
                    for (var i = 0; i < $scope.selectSales.length; i++) {
                        var value = $scope.selectSales[i];
                        var key = i;
            
                        //Validar precios en cero
                        if (value.precio == "" || value.precio <= 0) {
                            objectParams.numError = 2; objectParams.description = "Validar precios en Cero";
                            deferred.reject(objectParams);
                            return deferred.promise;
                            break;
                        }
            
                        //concatenar ids para el query de proceso interno venta
                        $scope.infoSale.conditionQueryProcesoInterno += "?,";
                        $scope.infoSale.arrayDataIdsQueryProcesoInterno.push(String(value.idProd));
            
                    }//Fin for
            
                    //Quitar la ultima coma del string del query de ProcesoInternoVenta
                    if (String($scope.infoSale.conditionQueryProcesoInterno).length > 1)
                        $scope.infoSale.conditionQueryProcesoInterno = String($scope.infoSale.conditionQueryProcesoInterno).substring(0, String($scope.infoSale.conditionQueryProcesoInterno).length - 1) + ")";//Se quita la ultima coma
            
            
                    deferred.resolve(objectParams);

            }else{
                $('#modalLoadingPedidos').modal('hide');
                objectParams.numError = 1; objectParams.description = "No se encontro el pedido";
                deferred.reject(objectParams);
                return deferred.promise;
                // $scope.messageShow("No se encontro el pedido");
            }
        })
        .catch(function (error) {
            $('#modalLoadingPedidos').modal('hide');
            objectParams.numError = 1; objectParams.description = error;
            deferred.reject(objectParams);
            return deferred.promise;
            // $scope.messageShow(error);
        });


        return deferred.promise;
    }

    /*
    * Funcion para preparar los productos como se van a insertar a tb_salidas_detalle_ventas_vm
    * Alex
    * Rediseño del modulo de Ventas
    * 12-11-17
    */

    $scope.arrayObjectIndexOf = function(array, property, valueProperty,firstResult = false) {
        var arrayCoincidencias = [];
        for (var i = 0, leng = array.length; i < leng; i++) {
                  if(typeof array.item=="undefined"){
            array.item=function(i){
              return this[i];
            }
          }
          if (String(array.item(i)[property]) === String(valueProperty)) {
                      if(firstResult){
                          return i;
                      }else{
                          arrayCoincidencias.push(i);
                      }
          }
          //else{arrayCoincidencias.push(-1);} //return i;
        }
        // return -1;
        return arrayCoincidencias;
    };

    $scope.ProcesoInternoVenta = function () {

        //funcion Succes del query que trae todos los productos de la BDs
        var functionSuccess = function (tx, rs) {
            // variables para el ticket
            var cost = 0;
            var ganancia = 0;
            var objectsProducts = [];
            var bndContinuar = true;
            var totalGeneral = 0;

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

                var respIndexOf = $scope.arrayObjectIndexOf(rs.rows, "id", saleA.idProd, true);
                if ((Array.isArray(respIndexOf) && respIndexOf.length > 0) || (!Array.isArray(respIndexOf) && respIndexOf >= 0)) {
                    var inventarioDoc = rs.rows.item(respIndexOf);

                    var stockBeforeSale = inventarioDoc.numProdExistencia;
                    var stockByProduct = saleA.cantidad;

                    if (saleA.isAgranel || saleA.granel == true || saleA.granel == "true") {
                        stockByProduct = (saleA.cantidad * 1000);

                        cost += inventarioDoc.precioCompra * saleA.cantidad;
                        totalBuyPricexProducto = inventarioDoc.precioCompra;
                        ganancia += (inventarioDoc.precioVenta - inventarioDoc.precioCompra) * saleA.cantidad; //VALIDAR
                        piecesxProduct = parseFloat(stockByProduct);
                        totalProfitxProduct = (inventarioDoc.precioVenta - inventarioDoc.precioCompra) * saleA.cantidad;
                        totalxProduct = parseFloat(inventarioDoc.precioVenta * saleA.cantidad);
                        subtotalxProduct = parseFloat(inventarioDoc.precioVenta * saleA.cantidad);
                        bulkOutIdPasarxProducto = inventarioDoc.idUnidadDeMedida;
                        bulkTotalxProducto = totalProfitxProduct;
                        totalGeneral += totalxProduct;
                    } else {
                        if (!inventarioDoc.profit) {
                            inventarioDoc.profit = parseFloat(inventarioDoc.precioVenta) - parseFloat(inventarioDoc.precioCompra);
                        }
                        totalBuyPricexProducto = inventarioDoc.precioCompra;
                        cost += inventarioDoc.precioCompra * stockByProduct;
                        ganancia += inventarioDoc.profit * stockByProduct;
                        piecesxProduct = parseFloat(stockByProduct);
                        totalProfitxProduct = parseFloat(inventarioDoc.profit * stockByProduct);
                        totalxProduct = parseFloat(inventarioDoc.precioVenta * stockByProduct);
                        subtotalxProduct = parseFloat(inventarioDoc.precioVenta * stockByProduct);
                        bulkOutIdPasarxProducto = 0;
                        bulkTotalxProducto = 0;
                        totalGeneral += totalxProduct;
                    }

                    var stockByProductAux = stockByProduct;
                    if ($scope.infoSale.mapObj.has(inventarioDoc.id)) {
                        stockByProductAux = $scope.infoSale.mapObj.get(inventarioDoc.id);
                    }

                    var numberInventaryProd = inventarioDoc.numProdExistencia - stockByProductAux;
                    var val = {
                        id: saleA.idProd,
                        numProdExistencia: (numberInventaryProd > 0) ? numberInventaryProd : 0
                    };
                    objectsStocks.push(val);
                    var objectProduct = $scope.proccessObjectDetalleSalida(
                        inventarioDoc.id,
                        ((bulkTotalxProducto) ? bulkTotalxProducto : 0),
                        inventarioDoc.precioVenta,
                        ((totalBuyPricexProducto) ? totalBuyPricexProducto : 0),
                        parseFloat(totalProfitxProduct),
                        0,
                        parseFloat(subtotalxProduct),
                        parseFloat(totalxProduct),
                        ((bulkOutIdPasarxProducto) ? bulkOutIdPasarxProducto : 0),
                        ((numberInventaryProd > 0) ? numberInventaryProd : 0),
                        ((inventarioDoc.rotacion) ? inventarioDoc.rotacion : 0),
                        0,
                        0,
                        0,
                        0,
                        0,
                        0,
                        0,
                        (String(inventarioDoc.favorito) == "true"),
                        '0',
                        inventarioDoc.codigoBarras,
                        inventarioDoc.nombre, // product (Agregar a APP D00)
                        ((piecesxProduct) ? piecesxProduct : 0),
                        inventarioDoc.descripcion,
                        inventarioDoc.nombreSubcategoria,
                        inventarioDoc.nombreFabricante,
                        null,
                        inventarioDoc.isAgranel,
                        "",
                        stockByProduct,
                        val.numProdExistencia,
                        stockBeforeSale
                    );

                    objectsProducts.push(objectProduct);

                } else {
                    alert("Producto '" + saleA.nombre + "' no encontrado en el inventario, se removera de la venta!");
                   
                    bndContinuar = false;
                    break;
                }

            } //END FOR DEL QUERY



            if (bndContinuar) {
                //DescontarInventario
                for (var key in objectsStocks) {
                    if (!objectsStocks.hasOwnProperty(key)) continue;
                    // $scope.refreshListSales(objectsStocks[key]);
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
                $scope.segundoProcesoInternoVenta($scope.infoSale.tipoPago, $scope.infoSale.cambio, $scope.infoSale.pago, ganancia, bndContinuar, $scope.infoSale.preSalesArray.length, cost, objectsProducts, totalGeneral);
            }
        };
        dbSql.makeInDB("SELECT inv.*, sub.nombre as nombreSubcategoria, fab.nombre as nombreFabricante FROM tb_inventario as inv LEFT JOIN  tb_subcategoria as sub ON inv.idSubcategoria = sub.id LEFT JOIN tb_fabricante as fab ON inv.idFabricante = fab.id  WHERE " + $scope.infoSale.conditionQueryProcesoInterno, $scope.infoSale.arrayDataIdsQueryProcesoInterno, functionSuccess, function (err) {
            Plugin_Alert.showAlert("¡Ups!", "Error en la Base de Datos", "false");
        });
    }

    $scope.comisionPorDetalleDePedido = function(articulos, venta) {
        articulos;
        var comision = venta.comision;
        var total = (venta.total) + (venta.comision)
        var totalDeProductos = articulos.length;

        for (i = 0; i < totalDeProductos; i++) {
            var item = articulos[i];

            var totalProd = (comision * item.subtotal) / (total);
            item.totalComisionTarjeta = totalProd + item.total;
        }
        return articulos;
    };

    $scope.segundoProcesoInternoVenta = function (tipoPago, cambio, pago, ganancia, bndContinuar, distinctItems, cost, objectsProducts, totalFullSale, nextTicket) {
        console.log('qpay segundo proceso objects products ', objectsProducts);
        if (dbSql != null && bndContinuar) {

            var date = new Date();
            var d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), date.getHours(), date.getMinutes(), date.getSeconds(), date.getMilliseconds()));
            fecha = date.getFullYear() + "-" + twoDigitNumber(date.getMonth() + 1) + "-" + twoDigitNumber(date.getDate()) + " " + twoDigitNumber(date.getHours()) + ":" + twoDigitNumber(date.getMinutes()) + ":" + twoDigitNumber(date.getSeconds()) + "." + (String(date.getMilliseconds())).substring(0, 2);
            var uuid = device.uuid;

            var typePayment = 1;//Efectivo

            var idTransaccionSale = 0;
            switch (String(tipoPago)) {
                case "2":
                    {
                        typePayment = 2;//Tarjeta
                        break;
                    }
                case "cobroLectorExterno":
                    {
                        typePayment = 8;//tarjeta externa
                        idTransaccionSale = $scope.lectorExterno.auth;
                        break;
                    }
            }

            // Validación de Qpay
            if ($scope.procesoQpay || (($rootScope.isTPV || $rootScope.isGhia) && typePayment == 2)) {
                if ($rootScope.isTPV || $rootScope.isGhia) {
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
                var idVentaNueva = $scope.idTicketBySale;
                if (isNaN(idVentaNueva) || idVentaNueva == null) {
                    idVentaNueva = date.getTime()
                }
                idVentaNueva = String(idVentaNueva);
                var comision = 0;
            }

            let lectorExterno = angular.copy($scope.lectorExterno);

            var ventaNueva = {
                "id": (idVentaNueva) ? idVentaNueva : date.getTime(),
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
                "lectorId":(lectorExterno && lectorExterno.lector && lectorExterno.lector.id) ? lectorExterno.lector.id : 0
            };
            //limpiar idTicket
            $scope.idTicketBySale = null;
            $scope.lectorExterno = {};

            objectsProducts = $scope.comisionPorDetalleDePedido(objectsProducts, ventaNueva);

            $scope.descripcionProductosQpay = angular.copy(objectsProducts);
            $scope.fechaVenta = (new Date(fecha.replace(" ", "T"))).getTime();

            if ($scope.procesoQpay) {
                $('#modalLoadingPedidos').modal('show');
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
            } else {
                $scope.guardadoVentas(tipoPago, cambio, pago, ganancia, bndContinuar, distinctItems, cost, objectsProducts, totalFullSale, nextTicket, ventaNueva, typePayment, date);
            }
        }
    }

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
                //CLEAN
                var costoCambio = 0;

                $scope.sendTPVSale(ventaNueva, objectsProductsTwo); //TODO ARC

                $scope.AddSaleFirebase(infoService, ventaNueva, typePayment, objectsProductsTwo);

                if (!$scope.$$phase) $scope.$apply(); // try{$scope.$apply();}catch(err){}

                //Terminar proceso de Pedido
                $scope.proccessOrderFinish();


                //Se imprime ticket cuando se puede
                if(printer.available){//HABILITA LA MODAL DE IMPRESION PARA IMPRESORA BLUETOOTH
                    if($scope.modalQpay){
                        $scope.modalQpay = false;
                        $rootScope.blockBackkeyDown = true;
                        $rootScope.blockBackkeyDownAccion = 0;
                        $scope.imprimirVoucherQpayBluetooth(true);
                        if(!$('#modalEnvioVoucher').hasClass("in")){
                            $('#modalEnvioVoucher').modal({
                                backdrop: 'static',
                                keyboard: false
                            }).on('hidden.bs.modal', function() {
                                $rootScope.blockBackkeyDown = false;
                            });
                        }
                    }else{
                        $('#modal-imprimir').modal('show');
                    }
                }
                else if($rootScope.isTPVSmartPOS){//HABILITA LA MODAL DE IMPRESION PARA IMPRESORA BLUETOOTH
                    if($scope.modalQpay){
                        $scope.modalQpay = false;
                        $rootScope.blockBackkeyDown = true;
                        $rootScope.blockBackkeyDownAccion = 0;
                        $scope.imprimirVoucherQpaySmartPOS(true);
                        if(!$('#modalEnvioVoucher').hasClass("in")){
                            $('#modalEnvioVoucher').modal({
                                backdrop: 'static',
                                keyboard: false
                            }).on('hidden.bs.modal', function() {
                                $rootScope.blockBackkeyDown = false;
                            });
                        }
                    }else{
                        $('#modal-imprimir').modal('show');
                    }
                }


                //Reenvio de comprobante
                if ($rootScope.networkStatusConnection && ventaNueva.tipoPago != "2") {
                        $scope.generaComprobanteCompra(ventaNueva, objectsProductsTwo);
                }

                var dateVenta = new Date(ventaNueva.fecha);
                $scope.reenvioComprobante(ventaNueva.id + "-" + dateVenta.getTime(), ventaNueva);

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
    }

    $scope.imprimirVoucherQpayBluetooth = function(firmaFlag = false){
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

    $scope.imprimirVoucherQpaySmartPOS = function(firmaFlag = false){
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

    $scope.imprimirTicketQpay = function() {
        $('#modal-imprimirQpay').modal('hide');
        if($rootScope.isTPV){//IMPLEMENTACION DE TPV NARANJA
            $scope.imprimirTicketTPVqpay();
        }else if(printer.available){//IMPLEMENTACION BLUETOOTH
            $scope.imprimirTicketQpayBluetooth();
        }
        else if($rootScope.isTPVSmartPOS){//IMPLEMENTACION BLUETOOTH
            $scope.imprimirTicketQpaySmartPOS();
        }
    };

    $scope.imprimirVoucherQpay = function(firmaFlag = false){
        if($rootScope.isTPV){//IMPLEMENTACION DE TPV NARANJA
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
        }else if(printer.available){//IMPLEMENTACION BLUETOOTH
            $scope.imprimirVoucherQpayBluetooth(false);
        }
        else if($rootScope.isTPVSmartPOS){//IMPLEMENTACION BLUETOOTH
            $scope.imprimirVoucherQpaySmartPOS(false);
        }
          
    };

    $scope.openModalTicketTPVqpay= function(){
        $('#modalEnvioVoucher').modal('hide');
        // $('#modal-imprimirQpay').modal('show');
    };

    $scope.generaComprobanteCompra = function(ventaImprimir, objectsProducts) {
        var fechaHora = ventaImprimir.fecha.split(" ");
        var hora = fechaHora[1].split(".")[0];
        var subtotalIVA = 0;
        var listaProducto = [];
        for (var i = 0; i < objectsProducts.length; i++) {
            var precioVentaTicket = objectsProducts[i].PrecioVenta;
            var importe = (precioVentaTicket * objectsProducts[i].piezas);
            subtotalIVA += importe;
            var existeProductoList = false;
            $.each(listaProducto, function(index, value) {
                if (!objectsProducts[i].carrierSale && !objectsProducts[i].paymentServiceSale && !objectsProducts[i].electronicCardsSale) {
                    if (value.id_prod == objectsProducts[i].id && value.precioUnitario == precioVentaTicket.toFixed(2)) {
                        existeProductoList = true;
                        value.cantidad += parseFloat(objectsProducts[i].piezas);
                        value.importe += parseFloat(importe);
                    }
                }
            });

            if (!existeProductoList) {
                var productoTicket = {
                    "id_prod": ((objectsProducts[i].carrierSale) ? (-1) : ((objectsProducts[i].paymentServiceSale) ? (-2) : ((objectsProducts[i].electronicCardsSale) ? (-3) : objectsProducts[i].idProd))),
                    "importe": importe,
                    "unidad": "PZA",
                    "precioUnitario": precioVentaTicket.toFixed(2),
                    "cantidad": objectsProducts[i].piezas,
                    "descripcion": objectsProducts[i].nombre
                }
                listaProducto.push(productoTicket);
            }
        }
        var totalDescuento = 0;
        
        var subTotalFin = subtotalIVA;
        // $scope.dataTicketTPV.subtotal = parseFloat(subTotalFin);
        subTotalFin = subTotalFin - totalDescuento;
        var subtotal = subTotalFin / 1.16;
        subtotal = parseFloat(subtotal.toFixed(2));
        var iva = subTotalFin - subtotal;
        var usuarioTicket = (infoService.usuarioCajero) ? infoService.usuarioCajero : "Administrador";

        clienteVenta = "";
        esFiado = "none";

        var dataTicket = {
            "tienda": $scope.nombreMacario,
            "folioVenta": ventaImprimir.id,
            "fecha": fechaHora[0],
            "hora": hora,
            "subtotal": subtotal,
            "iva": parseFloat(iva.toFixed(2)),
            "total": (parseFloat(subTotalFin)).toFixed(2),
            "pieCorreo": "Gracias por su compra&lt;br&gt;",
            "tipoDePago": (ventaImprimir.tipoPago == 2) ? "Tarjeta": "Efectivo",
            "vendedor": usuarioTicket,
            "productos": listaProducto,
            "descuento": parseFloat(totalDescuento.toFixed(2)),
            "esFiado": esFiado,
            "cliente": ""
        };
        //console.log("DataTicket", dataTicket);
        $scope.dataEnvioComprovante = dataTicket;
    }


    //Funcion para guardar reenvio de comprobante en FB
    //1-QPay
    //2-Pago Servicio
    //3-Comprobante Ticket
    $scope.reenvioComprobante = function (idReenvio, ventaNueva) {
        $scope.arrayReenvio = [];
        $scope.dataTicketTPV = {};
        $scope.dataTicketTPV.total    = ventaNueva.total.toFixed(2);
        $scope.dataTicketTPV.subtotal = parseFloat(ventaNueva.total.toFixed(2));
        $scope.dataTicketTPV.efectivo = ventaNueva.pago.toFixed(2);
        $scope.dataTicketTPV.cambio = (ventaNueva.pago - ventaNueva.total).toFixed(2);
        $scope.dataTicketTPV.clienteFiado = "";
        var data = {};
        if (typeof $scope.dataEnvioQpay != "undefined" && $scope.dataEnvioQpay != null) {
            data = {
                tipo: 1,
                data: JSON.stringify($scope.dataEnvioQpay),
                fecha: $scope.formatDate(new Date(), "yyyy-mm-dd hh:mm:ss"),
                movilId: infoService.idUsuarioOrigen,
                ofertas: JSON.stringify([]),
                dataTPV: JSON.stringify($scope.dataTicketTPV)
            }
            $scope.arrayReenvio.push(data);
        }

        if (typeof $scope.dataEnvioComprovante != "undefined" && $scope.dataEnvioComprovante != null) {
            data = {
                tipo: 3,
                data: JSON.stringify($scope.dataEnvioComprovante),
                fecha: $scope.formatDate(new Date(), "yyyy-mm-dd hh:mm:ss"),
                movilId: infoService.idUsuarioOrigen,
                ofertas: JSON.stringify([]),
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

    $scope.limpiarReenvioComprobante = function() {
        $scope.arrayComprobanteServicio = [];
        $scope.dataEnvioQpay = null;
        $scope.arrayReenvio = [];
        $scope.dataTicketTPV = {};
    }

    $scope.proccessOrderFinish = function(){
        if($scope.orderDetail && $scope.orderDetail.idPedido){

            var functionErrorService = function(err){
                $('#modalLoadingPedidos').modal('hide');
                $scope.messageShow(err);
            }
            $(".download_text").html( "Procesando cierre del pedido." );
            $('#modalLoadingPedidos').modal('show');
            $serviceOrder.changeStatusOrder($scope.orderDetail.idPedido, 6, $scope.orderDetail.idTipoPago).then(
                function (objService) {
                    if(objService && objService == "OK"){
                        // $scope.orderList.splice($scope.orderDetail.idx, 1);
                        $('#modalLoadingPedidos').modal('hide');
                        $("#confirmPaymentEffectiveModal").modal("show");
                        $scope.messageShow("Pedido entregado");
                        $scope.loadOrderActive();
                    } else {
                        functionErrorService("Respuesta inesperada del servicio.");
                    }
                },
                functionErrorService
            ).catch(functionErrorService);
            
        }else{
            $('#modalLoadingPedidos').modal('hide');
            $scope.messageShow("Error, no fue posible obtener el pedido que desea cancelar");
        }
    }

    //Sincronizar venta
    var products = [];
    var objVenta = {};

    $scope.sendTPVSale = function (ventaNueva, objProduct) {
        var products = [];
        var descountTATotal = 0;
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

        console.log("Venta Sync " + JSON.stringify(objVenta));
        //Guardar Venta para sincronizar
        var objSinc = {
            type: "venta",
            timestamp: objVenta.fecha_hora,
            object: JSON.stringify(objVenta)
        };
        //console.log("ObjectSincronice",JSON.stringify(objSinc),objSinc);

        var functionSuccess = function () {
            
            objVenta.subtotal = ventaNueva.total - descountTATotal;
            objVenta.descuentoTotal = descountTATotal
            for (var i = 0; i < products.length; i++) {
                  if (typeof products[i].paymentServiceSale != "undefined" && ventaAux[i].paymentServiceSale) {
                      var objProd = {
                          piezas: 1,
                          nombre: products[i].nombre,
                          precio: parseFloat(products[i].precioVenta),
                          total: parseFloat(products[i].precioVenta),
                          paymentService: products[i].paymentService
                      };
                      objVenta.producto.push(objProd);
                  }
            }
  
            if ($scope.isQpay) {
                $scope.ticketInfo.objTDC = $scope.transaccionQpay;
                $scope.creaTicketQpay();
                $scope.isQpay = false;
                $scope.desconectarQpay();
            } else {
                if ((infoService.alias.indexOf('WPOS-3') !== -1) || (infoService.alias.indexOf('msm8916_32') !== -1)) {
                    $('#modalImpSale').modal('show');
                }
            }

            $scope.sendSaleProcess(); //Enviar la sincro
        }
        dbSql.insertRow("Synchronization", objSinc, functionSuccess);
    };


    $scope.creaTicketQpay = function() {
        $timeout(function() {
            $('#imagenFirma').empty();
            var image = new Image();
            image.src = 'data:image/png;base64,' + $scope.imagenFirma;
            if((!$rootScope.isTPV && !$rootScope.isGhia && !$rootScope.isTPVSmartPOS && $scope.transaccionQpay.CVM != 'AUTORIZADO_MEDIANTE_FIRMA_ELECTRONICA') && parseFloat($scope.ticketInfo.Monto) > $scope.montoQPS)
            document.getElementById("imagenFirma").appendChild(image);
            $('#modalDescripcionPagoQpay').modal({
                backdrop: 'static',
                keyboard: false
            });
            if (!$scope.$$phase) $scope.$apply();
        }, 2000);
    };

    //Subir venta a firebase

    $scope.AddSaleFirebase = function (infoService, ventaNueva, typePayment, objectsProducts) {

        var ref = firebase.database().ref();
        var date = new Date();
        var fecha = date.getFullYear() + "-" + twoDigitNumber(date.getMonth() + 1) + "-" + twoDigitNumber(date.getDate()) + " " + twoDigitNumber(date.getHours()) + ":" + twoDigitNumber(date.getMinutes()) + ":" + twoDigitNumber(date.getSeconds()) + "." + date.getMilliseconds();
        //console.log("objProduct", objectsProducts);
        for (var i = 0; i < objectsProducts.length; i++) {
            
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
                if(ventaNueva.lectorId != 0){
                    transaccion.lectorId = ventaNueva.lectorId;
                    // transaccion.lector = ($scope.arrayLectores && $scope.arrayLectorByID(ventaNueva.lectorId) && $scope.arrayLectorByID(ventaNueva.lectorId).nombre) ? $scope.arrayLectorByID(ventaNueva.lectorId).nombre : "";
                }

                $scope.saveTransaccion(angular.copy(transaccion));
                monto_tran = "";

                // var file = transaccion;
                // if ($rootScope.networkStatusConnection) {
                //     var uploadTask = ref.child("Tiendas/" + idTienda + '/transaccion/').push(file);
                //     monto_tran = "";
                // } else {
                //     var tranSync = {
                //         type: "transaccion",
                //         timestamp: transaccion.fecha,
                //         object: JSON.stringify(transaccion)
                //     };

                //     var functionSuccess = function () {
                //     }
                //     dbSql.insertRow("SyncEntryMoney", tranSync, functionSuccess);
                // }
        }
    };

    /**
        * Función para subir transaccion a Firebase, si no es posible, se guardará en BDs
        * @param {object} transaccion 
        */
    $scope.saveTransaccion = function(transaccion){

        var file = transaccion;
        var tranSync = {
        type: "transaccion",
        timestamp: transaccion.fecha,
        object: JSON.stringify(transaccion)
        };

        var functionSuccess = function() {
            if ($rootScope.networkStatusConnection) {
                var ref = firebase.database().ref();
                var uploadTask = ref.child("Tiendas/" + idTienda + '/transaccion/').push(file, function(err){
                    if(!err){
                        var condition = "object = ? and type = ?";
                        var arraydataCond = [tranSync.object,tranSync.type];
                        dbSql.deleteRow("SyncEntryMoney",condition,arraydataCond, function(){
                            console.log("Sync y Delete transacción in DB");
                        }, function(){
                            $scope.messageShow("<strong>Error en el reporte de la transacción, es necesario que se ponga en contacto con soporte para no tener problemas en su corte de caja.", 6500);
                        });
                    }
                });
            }
        }
        dbSql.insertRow("SyncEntryMoney", tranSync, functionSuccess);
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

    /**
     * Proceso cancelar
     */
    $scope.showCancel = function(ord, idx){
        $scope.orderDetail = ord;
        $scope.orderDetail.idx = idx;
        $("#confirmCancel").modal("show");
    }
    //Función para cancelar orden
    $scope.cancelOrder = function(){
        if($scope.orderDetail && $scope.orderDetail.idPedido){

            var functionErrorService = function(err){
                $('#modalLoadingPedidos').modal('hide');
                $scope.messageShow(err);
            }
            $(".download_text").html( "Cancelando pedido." );
            $('#modalLoadingPedidos').modal('show');
            $serviceOrder.changeStatusOrder($scope.orderDetail.idPedido, 7, $scope.orderDetail.idTipoPago).then(
                function (objService) {
                    if(objService && objService == "OK"){
                        $scope.orderList.splice($scope.orderDetail.idx, 1);
                        $("#confirmCancel").modal("hide");
                        $('#modalLoadingPedidos').modal('hide');
                        $scope.messageShow("Pedido cancelado");
                    } else {
                        functionErrorService("Respuesta inesperada del servicio.");
                    }
                },
                functionErrorService
            ).catch(functionErrorService);
            
        }else{
            $('#modalLoadingPedidos').modal('hide');
            $("#confirmCancel").modal("hide");
            $scope.messageShow("Error, no fue posible obtener el pedido que desea cancelar");
        }
    }
    
    /**
     * Buscador de productos
     */
    $scope.countCaracterSearch = 0;
    $scope.msgRespSearchProd = "";
    $scope.textSearchProductOrder = "";
    $scope.objSearchResult = [];
    $scope.searchProductOrder = function() {
        $scope.countCaracterSearch++;
        setTimeout(function() {
            $scope.countCaracterSearch--;
            if ($scope.countCaracterSearch < 1) {
                $scope.objSearchResult = [];
                if (String($scope.textSearchProductOrder) != "" && String($scope.textSearchProductOrder).length > 2) {
                    $rootScope.respSearchProductShow = true;
                    if (dbSql != null) {
                        $scope.msgRespSearchProd = "Buscando ...";
                        if (!$scope.$$phase) $scope.$apply();

                        var textSearch = String($scope.textSearchProductOrder).replace(" ", "%");
                        var arrayData = ["%" + textSearch + "%", "%" + textSearch + "%", "%" + textSearch + "%"];

                        var functionSuccess = function(tx, rs) {
                            $scope.msgRespSearchProd = "";
                            if (rs.rows.length > 0) {
                                for (var i = 0; i < rs.rows.length; i++) {
                                    let prod = rs.rows.item(i);
                                    if($scope.orderDetail && $scope.orderDetail.porcentaje){
                                        prod.precioVenta = prod.precioVenta * $scope.orderDetail.porcentaje;
                                    }
                                    $scope.objSearchResult.push(prod)
                                    if (!$scope.$$phase) $scope.$apply();
                                }
                                if (!$scope.$$phase) $scope.$apply();
                            } else {
                                $scope.msgRespSearchProd = "¡Sin registros en Inventario!";
                                if (!$scope.$$phase) $scope.$apply();
                            }
                            if (!$scope.$$phase) $scope.$apply();
                        };
                        dbSql.makeInDB("SELECT * FROM tb_inventario WHERE REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LOWER(nombre),'á','a'), 'é','e'),'í','i'),'ó','o'),'ú','u'),'ñ','n') like REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LOWER(?),'á','a'), 'é','e'),'í','i'),'ó','o'),'ú','u'),'ñ','n') or REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LOWER(descripcion),'á','a'), 'é','e'),'í','i'),'ó','o'),'ú','u'),'ñ','n') like REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LOWER(?),'á','a'), 'é','e'),'í','i'),'ó','o'),'ú','u'),'ñ','n') or codigoBarras like ? " + $rootScope.skusQuickSale, arrayData, functionSuccess);
                    }
                } else if (String($scope.textSearchProductOrder) == "") {
                    $scope.msgRespSearchProd = "";
                    $scope.textSearchProductOrder = "";
                    if (!$scope.$$phase) $scope.$apply();
                }
            }
        }, 1500);
    }

    /**
         * Función para escanear con los diferentes plugins 
         * Scandit inicializado en la variable picker
         * zBar Que se ejecuta en el caso de error de Scandit
         */
    $scope.scanBarCode = function() {
        cordova.plugins.diagnostic.requestCameraAuthorization(function(status) {
            $rootScope.blockBackkeyDown = true;              
            $scope.noShowEdit = true;
            var paramScanCode = {};
            paramScanCode.continuousMode = true;
            
            paramScanCode.isActiveScandit = ($scope.configuracionesGlobales && $scope.configuracionesGlobales.scandit)? true : false;
            paramScanCode.numberScan = 0;
            
            $scanCB.scanCode(function(resp){
              if(resp.length < 5 || resp.length >= 15 || !(/^\d+$/.test(resp)) || !$.isNumeric(resp)){
                  console.log("barcode scan ", resp);
                  alert("Lectura incorrecta, por favor inténtalo nuevamente");
              }else{
                    paramScanCode.numberScan = paramScanCode.numberScan + 1;
                    $scope.processCode(resp);
              }                    
            },function(){
              if (paramScanCode.numberScan == 0) {
                  $scope.messageShow(" <strong>¡Ups!</strong> No fue posible leer el código de barras.");
              }
            }, paramScanCode);
        }, function(error) {
             $scope.messageShow("Lo sentimos, la cámara de Android ha encontrado un problema. Intente dar permisos en Ajustes > Aplicaciones > AppD00 > Permisos.")
        });
    }

    $scope.processCode = function(data) {
        var arrayColumns = ["*"];
        var condition = "codigoBarras = ?";
        var arrayData = [String(data.trim())];
        var codigoBarrasValidacion = data.trim();
        if($.isNumeric(codigoBarrasValidacion)){
            var functionSuccess = function(tx, rs) {
                if (rs.rows.length > 0) {
                    $scope.selectedProdAdd($rootScope.setObjectProductInventory(rs.rows.item(0)));
                } else {
                    $scope.messageShow(" <strong>¡Ups!</strong> No se encontro el producto en el inventario.");
                }
            };

            var functionError = function(tx, err) {
                alert("No se encontraron registros");
            };
            dbSql.selectRows("tb_inventario", arrayColumns, condition, arrayData, functionSuccess, functionError);
        }
    }

    /**
     * COMPARTIR UBICACIÓN
     */
    $scope.messageShare = "";
    $scope.urlToShare ="https://maps.google.com/?q=";//https://maps.google.com/?q=23.135249,-82.359685
    $scope.showSharedAddress = false;
    $scope.sendAddressConfirm = function(orderLocation){
        $scope.messageShare = "";
        $scope.urlToShare ="https://maps.google.com/?q=";
        if(orderLocation && orderLocation.idPedido){
            $scope.showSharedAddress = true;
            $scope.messageShare = "Pedido " + orderLocation.idPedido + ". \nA nombre de " + orderLocation.nombreCliente + ".  \nDirección de entrega: \n"+ orderLocation.calle
            +"  "+((orderLocation.noExt) ? 'No. Ext: ' + orderLocation.noExt:'')
            +"  "+((orderLocation.noExt) ? 'No. Int: ' + orderLocation.noInt:'')
            +"  "+orderLocation.colonia
            +"  "+orderLocation.ciudad
            +"  "+orderLocation.estado
            +"  "+((orderLocation.noExt) ? 'CP: ' + orderLocation.cp:'')
            +"  \n";
            $scope.urlToShare = $scope.urlToShare + orderLocation.latitud + ","+ orderLocation.longitud ;
        }else{
            $scope.showSharedAddress = false;
            $scope.messageShow("Error, no fue posible obtener el pedido que desea compartir");
        }
    }

    $scope.sendAddressCancel = function(){
        $("#direccionModal").modal("hide");
        $scope.showSharedAddress = false;
    }


    $scope.getURLToShare = function(){
        $( ".download_text" ).html( "Consultando texto para compartir..." );
        $('#modalLoadingPedidos').modal('show');
        firebase.database().ref("configuraciones/invitaciones/EyPagoPOS").once("value",function(snaps){
            if (snaps.exists()) {
                $scope.urlBase = snaps.val().urlBase;
                $scope.messageShare = snaps.val().mensaje;
                $('#modalLoadingPedidos').modal('hide');
                if (!$scope.$$phase) $scope.$apply();
            } else{
                $('#modalLoadingPedidos').modal('hide');
            }
        });
    };

     $scope.shareFBMLocation = function(){
        appAvailability.check(
           'com.facebook.orca', // URI Scheme
           function() {  // Success callback
             Socialshare.share({
               'provider': 'fb-messenger',
               'attrs': {
                 'socialshareUrl':  $scope.messageShare + " " + $scope.urlToShare
               }
            });
          },
          function() {  // Error callback
             window.open("market://details?id=com.facebook.orca","_system");
         }
       );
    };

    $scope.shareWALocation = function(){
        appAvailability.check(
           'com.whatsapp', // URI Scheme
           function() {  // Success callback
             Socialshare.share({
               'provider': 'whatsapp',
               'attrs': {
                 'socialshareUrl':  $scope.urlToShare,
                 'socialshareText': $scope.messageShare
               }
            });
          },
          function() {  // Error callback
             window.open("market://details?id=com.whatsapp","_system");
         }
       );
    };

    $scope.shareTelegramLocation = function(){
        appAvailability.check(
           'org.telegram.messenger', // URI Scheme
           function() {  // Success callback
             var href = 'tg://msg?text=' + encodeURIComponent($scope.messageShare) + '%0A' + encodeURIComponent($scope.urlToShare);
             window.open(href,"_system");
          },
          function() {  // Error callback
             window.open("market://details?id=org.telegram.messenger","_system");
         }
       );
   
    };

    $scope.shareSMSLocation = function(){
        Socialshare.share({
          'provider': 'sms',
          'attrs': {
            'socialshareUrl':  $scope.urlToShare,
            'socialshareText': $scope.removeAcents($scope.messageShare)
          }
       });
    };

    $scope.removeAcents = function(texto){
        texto = texto.replace(/[áàäâ]/g, "a");
        texto = texto.replace(/[éèëê]/g, "e");
        texto = texto.replace(/[íìïî]/g, "i");
        texto = texto.replace(/[óòôö]/g, "o");
        texto = texto.replace(/[úùüü]/g, "u");
        return texto;
    };

    angular.element(document).ready(function() {
        $scope.initPedidos();
    });
});