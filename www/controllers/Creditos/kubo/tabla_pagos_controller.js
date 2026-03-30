app.controller('tablaPagosController', function($scope, $location, $rootScope){

   //onBackPressed 
   $rootScope.backHeader=function(){
		window.location = "#tablaPagos-kubo";
	}


	  $rootScope.direccion = $location.path();
    $rootScope.$apply();
    
    $scope.pagos = $rootScope.pagosKubo;
    console.log("pagosKubo",$scope.pagos);
});