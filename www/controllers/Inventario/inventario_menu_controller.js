var tipoSalida = "";
app.controller('menuInventarioController', function($scope, $location, $rootScope,$http,$modalVM){

  $rootScope.direccion = $location.path();
  document.addEventListener("deviceready", function(){
    /*if(window.localStorage.getItem("ayudaInventario")==null){
      setTimeout($rootScope.pintarAyuda,1000);
      window.localStorage.setItem("ayudaInventario",true);
    }*/
  }, false);

  $scope.goToSalidasInventario = function(){
     // $location.path("/salidas-inventario");
    //   navigator.vibrate(50);
      // $scope.$apply();
	$rootScope.blockBackkeyDown = true;
    $("#modal-tipoSalida").modal("show").on('hidden.bs.modal', function () {
		$rootScope.blockBackkeyDown = false;
	});
  }

  $scope.goToProductosInventario = function(){
       $location.path("/inventario");
        navigator.vibrate(50);
        // $scope.$apply();
  };

  $scope.goToAjustesInventario = function(){
     $location.path("/inventario_ajustes");
      navigator.vibrate(50);
      // $scope.$apply();
  }
  $scope.oculta = function() {
    $http.post('index.html', {action:"movimientosInventario"}).success(function(){
      var a = document.getElementById('options');
      console.log(a.style.display);
      if(a.style.display == "block"){
        a.style.display = "none"
      }else{
        a.style.display = "block"
      }
    });
  }

  $scope.goToRegistrosInventario = function(){
     $location.path("/inventario_registro");
      navigator.vibrate(50);
      // $scope.$apply();
  }


  $scope.goToEntradasInventario = function(){
     $location.path("/entradas-inventario");
      navigator.vibrate(50);
      // $scope.$apply();
  }

	$scope.goToSalidasInventarioModal = function(tipoSal){
		tipoSalida = tipoSal;
		$("#modal-tipoSalida").modal("hide");
		$location.path('/salidas-inventario');
		navigator.vibrate(50);
	}

  $scope.openModalMotivoBaja = function()
  {
    var dataModal ={
       buttonCloseModal:true,
       blockModal:false,
       title:"MOTIVO DE BAJA",
       idContent:"modalBajaInventario",
       activeButtonCancel:true,
       textButtonCancel:"CANCELAR"
    };
   	$modalVM.html(dataModal);
  }

  // $("#tipo-personal").click(function(){
    // tipoSalida = "Personal";
    // $("#modal-tipoSalida").modal("hide");
    // $location.path('/salidas-inventario');
    // navigator.vibrate(50);
  // });
  // $("#tipo-caduco").click(function(){
    // tipoSalida = "Caduco";
    // $("#modal-tipoSalida").modal("hide");
    // $location.path('/salidas-inventario');
    // navigator.vibrate(50);
  // });
  // $("#tipo-merma").click(function(){
    // tipoSalida = "Merma";
    // $("#modal-tipoSalida").modal("hide");
    // $location.path('/salidas-inventario');
    // navigator.vibrate(50);
  // });
  // $("#tipo-otro").click(function(){
    // tipoSalida = "Otro";
    // $("#modal-tipoSalida").modal("hide");
    // $location.path('/salidas-inventario');
    // navigator.vibrate(50);
  // });

});
