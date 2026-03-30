app.controller('tablaPagosFcController', function($scope, $location, $rootScope){

   //onBackPressed 
   $rootScope.backHeader=function(){
		window.location = "#tablaPagos-fincaja";
	}


	  $rootScope.direccion = $location.path();
    $rootScope.$apply();
    
    $scope.pagos = $rootScope.pagosFincaja;
    console.log("pagosFincaja",$scope.pagos);

});