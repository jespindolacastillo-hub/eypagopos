app.controller('comprasController', function($scope, $location, $rootScope, $log){

	/**
	 * Habilita o deshabilita la rotación en IOS únicamnte.
	 * Regresar tue para habilitar o false para deshabilitar.
	 */
	window.shouldRotateToOrientation = function(degrees) {
		return true;
	};

	//Hide Sidebar
	$(".sidebar-right").removeClass("sidebar-open");

	document.addEventListener("deviceready", comprasReady, false);

	function comprasReady(){

		dev_width = screen.width;
		dev_height = screen.height;		
		var parent_container_height = dev_height - 80;
		$(".container-compras").height(parent_container_height);
		$(".container-compras").css("overflow", "scroll");
        window.addEventListener("orientationchange", function orientationChange(e) {
         	var orientation = "portrait";
         	
         	if (window.orientation == -90 || window.orientation == 90) {
	        	orientation = "landscape";
         	}
         	
         	$(".container-compras").height(dev_height - 80);
     	}, true);
     	
	}	

	$rootScope.direccion = $location.path();

	$scope.filtroProveedor = "Bimbo";
	$scope.pedido = false;
	$scope.inicio = true;

	$scope.modalCompras = function() {
		$("#modal-compras").modal('show');
	}

	$scope.modalComprasClose = function() {
		$("#modal-compras").modal('hide');
	}

	$scope.modalAgregar = function() {
		$("#modal-agregar").modal('show');
	}

	$scope.modalAgregarClose = function() {
		$("#modal-agregar").modal('hide');
	}

	$scope.modalConfirmar = function() {
		$("#modal-confirmar").modal('show');
	}

	$scope.modalConfirmarClose = function() {
		$("#modal-confirmar").modal('hide');
	}

	$scope.modalExito = function() {
		$("#modal-exito").modal('show');
	}

	$scope.modalExitoClose = function() {
		$("#modal-exito").modal('hide');
	}

	$scope.cerrar = function() {
		$location.path("/sales");
	}

	$scope.productosAgregar = [
		{
			producto: "Coca Cola 355ml. lata",
			precio: 9,
			cantidad: 1,
			oferta: "Rebaja"
		},
		{
			producto: "Coca Cola 355ml. lata",
			precio: 9,
			cantidad: 1,
			oferta: "Rebaja"
		},
		{
			producto: "Coca Cola 355ml. lata",
			precio: 9,
			cantidad: 1,
			oferta: "Rebaja"
		}
	];

	$scope.productosTabla = [
		{
			proveedor: "Pepsi",
			productos:
			[
				{
					producto: "Coca Cola 355ml. lata",
					precio: 9,
					cantidad: 1,
					oferta: "Rebaja"
				},
				{
					producto: "Coca Cola 355ml. lata",
					precio: 9,
					cantidad: 1,
					oferta: "Rebaja"
				},
				{
					producto: "Coca Cola 355ml. lata",
					precio: 9,
					cantidad: 1,
					oferta: "Rebaja"
				}
			]
		},
		{
			proveedor: "Bimbo",
			productos:
			[
				{
					producto: "Coca Cola 355ml. lata",
					precio: 9,
					cantidad: 1,
					oferta: "Rebaja"
				},
				{
					producto: "Coca Cola 355ml. lata",
					precio: 9,
					cantidad: 1,
					oferta: "Rebaja"
				},
				{
					producto: "Coca Cola 355ml. lata",
					precio: 9,
					cantidad: 1,
					oferta: "Rebaja"
				}
			]
		}
	];

	$scope.productosPedido = [
		{
			proveedor: "Pepsi",
			productos:
			[
				{
					producto: "Coca Cola 355ml. lata",
					precio: 9,
					cantidad: 1,
					oferta: "Rebaja"
				},
				{
					producto: "Coca Cola 355ml. lata",
					precio: 9,
					cantidad: 1,
					oferta: "Rebaja"
				},
				{
					producto: "Coca Cola 355ml. lata",
					precio: 9,
					cantidad: 1,
					oferta: "Rebaja"
				}
			]
		},
		{
			proveedor: "Sabritas",
			productos:
			[
				{
					producto: "Coca Cola 355ml. lata",
					precio: 9,
					cantidad: 1,
					oferta: "Rebaja"
				},
				{
					producto: "Coca Cola 355ml. lata",
					precio: 9,
					cantidad: 1,
					oferta: "Rebaja"
				},
				{
					producto: "Coca Cola 355ml. lata",
					precio: 9,
					cantidad: 1,
					oferta: "Rebaja"
				}
			]
		}
	];


	$scope.totalVenta = 0;

	// Calcular el total de los productos en pedido
	$scope.calcularTotal = function() {
		$scope.totalVenta = 0;
		for (var i = 0; i < $scope.productosPedido.length; i++) {
			for(j = 0; j < $scope.productosPedido[i].productos.length; j++) {
				$scope.totalVenta += ($scope.productosPedido[i].productos[j].precio * $scope.productosPedido[i].productos[j].cantidad);
			}
		}
	}

	$scope.calcularTotal();

	// $scope.$watch('productosPedido', function() {
	// 	$scope.calcularTotal();
	// });

	
	$scope.detallePedido = function(index) {
		if ( $("#bimbo" + index).is( ":hidden" ) ) {
			$("#bimbo" + index).slideDown( 500 );
		} else {
			$("#bimbo" + index).slideUp( 500 );
		}
	}

	// Agregar productos al pedido
	$scope.comprasPedido = function() {

		var obj = {
			proveedor: $scope.filtroProveedor,
			productos: []
		};

		var siProd = false;

		for (var i = 0; i < $scope.productosTabla.length; i++) {
			// $log.debug($scope.productosTabla[i].proveedor);
			if($scope.productosTabla[i].proveedor == $scope.filtroProveedor) {
				// $log.debug($scope.productosTabla[i].proveedor);
				for(j = 0; j < $scope.productosTabla[i].productos.length; j++) {
					// $log.debug($scope.productosTabla[i].productos[j]);
					if($scope.productosTabla[i].productos[j].cantidad > 0) {
						obj.productos.push(angular.copy($scope.productosTabla[i].productos[j]));
						// $log.debug(obj.productos);
						siProd = true;
					}
				}
			}
		}

		if(siProd) {
			$scope.productosPedido.push(obj);
		} 

		$scope.pedido = true;

		$scope.calcularTotal();
	}

	$scope.nuevoProveedor = function() {
		$("#modal-compras").modal('hide');
		$scope.pedido = false;
	}

	$scope.modalComprasInicio = function() {
		if($scope.inicio) {
			$("#modal-compras").modal('show');
		}
		$scope.inicio = false;
	}

	// Elimina producto del pedido, espera como parámetro el index del producto e index del proveedor
	$scope.eliminarProducto = function(indexProveedor, indexProducto) {
		// $scope.total1 -= $scope.venta1[index].precio * $scope.venta1[index].cantidad;
		// $scope.venta1.splice(index, 1);
		// $scope.calcularTotal();
		// $scope.productosPedido[indexProveedor].productos[indexProducto]
		$scope.productosPedido[indexProveedor].productos.splice(indexProducto, 1);
		if ($scope.productosPedido[indexProveedor].productos.length <= 0) {
			$scope.productosPedido.splice(indexProveedor, 1);
		}
		$scope.calcularTotal();
		// $log.debug(indexProveedor, indexProducto);
	}

	// Elimina del pedido todos los productos de un proveedor, espera como parámetro el index del proveedor 
	$scope.eliminarProveedor = function(indexProveedor) {
		$scope.productosPedido.splice(indexProveedor, 1);
		$scope.calcularTotal();
	}

	// Elimina productos que esperan ser agregados al pedido
	$scope.eliminarProductoTabla = function(indexProveedor, indexProducto) {
		$scope.productosTabla[indexProveedor].productos.splice(indexProducto, 1);
	}
});