app.controller('ofertasNewController', function($scope, $location, $rootScope, $log,factoryDownload,factoryCatalog){

	$scope.producto_regalo = [];

	$scope.changeSectionOferta = function(section){
        $location.path("/"+section);
        navigator.vibrate(50);
	};

	$rootScope.scanCode = function() {
		cordova.plugins.diagnostic.requestCameraAuthorization(function(status){
			$rootScope.blockBackkeyDown = true;
			console.log("bloqueando back");

			var paramScanCode = {};
				paramScanCode.continuousMode = false;
				paramScanCode.isActiveScandit = ($scope.configuracionesGlobales && $scope.configuracionesGlobales.scandit)? true : false;
			$scanCB.scanCode(function(resp){
				setTimeout(function(){
					$rootScope.blockBackkeyDown = false;
				},1000);
				$scope.processCode(resp);
			},function(){
				$scope.errorShow(" <strong>¡Ups!</strong> No fue posible leer el código de barras.");
			}, paramScanCode);

		}, function(error){
			console.log("error de camara ",JSON.stringify(error));
		 
		    $scope.errorShow("Lo sentimos, la cámara de Android ha encontrado un problema. Intente dar permisos en Ajustes > Aplicaciones > AppD00 > Permisos.")
		});
	};

	$scope.processCode=function(data){
		console.log("processCode");
		// var inventarioProd = "ProductInventory_"+idTienda+"_"+data.trim();
		var arrayColumns=["*"];
		var condition="codigoBarras = ?";
		var arrayData = [String(data.trim())];
		$rootScope.arrayImageNotFundOfertas = [];
		//$scope.getCategories(true);
		//$scope.getUnits();

		var functionSuccess= function(tx, rs) {
			console.log("functionSuccess");
			if(rs.rows.length>0){
				$scope.producto_regalo = $rootScope.setObjectProductInventory(rs.rows.item(0));
				$rootScope.validateImages("image_"+rs.rows.item(0).id, rs.rows.item(0).pathSmallBitmap, 0, "new_ofertas");
	            if (!$scope.$$phase) $scope.$apply();
				//$scope.agregarProductoVenta($rootScope.setObjectProductInventory(rs.rows.item(0)), undefined,true);
	            //$rootScope.buscar();
			}else{
				if(dbSql!=null){

					console.log("No lo encontro, buscara en BD2");


					//Buscar producto en Base Precargada
					// var arrayColumnsIntern=["*"];
					// var conditionIntern="codigoBarras = ?";
					// var arrayDataIntern = [data.trim()];

					// var functionSuccessIntern= function(tx2, rs2) {
						// if(rs2.rows.length>0){
							// $scope.selectedObjectAction(rs2.rows.item(0),true);
						// }else{
							// if($rootScope.networkStatusConnection){//Tiene conexión a internet??
								// var failFunction = function(msg){
									// $scope.errorShow(msg);
									// $scope.prodNuevo.SKU = data.trim();
									// if (!$scope.$$phase) $scope.$apply();
									// $scope.modalNuevoProducto();
								// };
		    					// $scope.searchProductWithService(data.trim(), null, failFunction, $scope.agregarProductoAlInventario);
							// }else{//Fin if sin inte
                                // $scope.prodNuevo.SKU = data.trim();
                                // if (!$scope.$$phase) $scope.$apply();
                                // $scope.modalNuevoProducto();
                            // }
						// }
			        // };

					// var functionErrorIntern = function(tx, err) {
						// /* alert("No se encontraron registros");
	   				    //$("#mp-pusher").removeAttr( 'style' );*/

				        // $scope.modalEditProducto();
			        // };

					// dbSql.selectRows("tb_productos", arrayColumnsIntern, conditionIntern, arrayDataIntern, functionSuccessIntern, functionErrorIntern);
				}else{
					// if($rootScope.networkStatusConnection){//Tiene conexión a internet??
						// var failFunction = function(msg){
							// $scope.errorShow(msg);
							// $scope.prodNuevo.SKU = data.trim();
							// if (!$scope.$$phase) $scope.$apply();
							// $scope.modalNuevoProducto();
						// };
    					// $scope.searchProductWithService(data.trim(), null, failFunction, $scope.agregarProductoAlInventario);
					// }else{//Fin if sin inte
                        // $scope.prodNuevo.SKU = data.trim();
                        // if (!$scope.$$phase) $scope.$apply();
                        // $scope.modalNuevoProducto();
                    // }
				}
			}
        };

		var functionError = function(tx, err) {
            console.log("functionErrorIntern Base 1",err);
			alert("No se encontraron registros");
            console.log("No se encontraron registros",JSON.stringify(err));
        };

		dbSql.selectRows("tb_inventario", arrayColumns, condition, arrayData, functionSuccess, functionError);
	};

	$scope.getImageNotFund = function (index){
		if (!$scope.$$phase) $scope.$apply();
		return $rootScope.arrayImageNotFundOfertas[index];
	}
});
