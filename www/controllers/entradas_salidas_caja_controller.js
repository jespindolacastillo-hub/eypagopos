app.controller('entradaCajaController', function($scope, $location, $rootScope, $sce) {
	$scope.cantidad;
	$scope.descripcion;

	document.addEventListener("deviceready", entradaCajaReady, false);
	function entradaCajaReady(){
		
	}

	$scope.validarEntradaCaja()=function{
		guardarCaja();
	};

	function guardarEntradaCaja(){
		var entrada={
			tipo:1,//entrada
			tipoTransaccion:6//TODO ???
			tipoPago:1//efectivo TODO VALIDAR???
			idVenta:"-1",
			idCajero:"-1",//TODO ver de donde se puede obtener
			usuarioOrigen:idTienda,
			idProd:"-1",
			descripcion:$scope.descripcion,
			subCat:"-1",
			fab:"-1",
			monto:$scope.cantidad,
			ganancia:0
		}
		entrada.idCorte;//TODO corte caja actual
		entrada.fecha;//TODO YYYY-MM-DD HH:MM:SS
	}

});

app.controller('salidaCajaController', function($scope, $location, $rootScope, $sce) {
	$scope.distribuidores;
	$scope.tipos=[
		"Seleccione",
		"Devolucion",//1
		"Pago Proveedor",//2
		"Negocio",//3
		"Otros",//4
		"Condonación"//5
	];//catalogo
	$scope.cantidadDisponible;
	$scope.cantidad;
	$scope.tipo;
	$scope.descripcion;

	
	$scope.nombreDistribuidor;

	document.addEventListener("deviceready", salidaCajaReady, false);
	function salidaCajaReady(){
		//TODO llenar distribuidores
	}

	function guardarSalidaCaja(){
		var salida={
			tipo:2,//salida
			tipoPago:1//efectivo TODO VALIDAR???
			idVenta:"-1",
			idCajero:"-1",//TODO ver de donde se puede obtener
			usuarioOrigen:idTienda,
			idProd:"-1",
			descripcion=$scope.descripcion,
			subCat:"-1",
			fab:"-1",
			monto:$scope.cantidad,
			ganancia:0
		}
		salida.tipoTransaccion;//TODO de select obtener tipoTransaccion
		salida.idCorte;//TODO corte caja actual
		salida.fecha;//TODO YYYY-MM-DD HH:MM:SS
	}
});