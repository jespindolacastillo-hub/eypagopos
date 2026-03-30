app.controller('suscripcionVigencia_controller', ['$scope', '$location', '$rootScope', function($scope, $location, $rootScope) {
  $rootScope.direccion = $location.path();
  $rootScope.blockBackkeyDown = true;
  $scope.numberDate1 = 0;
  $scope.numberDate2 = 0;
  $scope.renovarFlag = (infoService.suscripcion) ? infoService.suscripcion.verModalRenovacion:true;
  if(!$scope.renovarFlag)
  $scope.renovarFlag = !infoService.suscripcion.esVigente;
  $scope.MesVencimiento = "";
  $scope.yearVencimiento = "";

  $scope.getDiasFaltantes = function(){
    var fechaInicio = new Date().getTime();
    var fechaFin    = new Date(infoService.suscripcion.finSuscripcion).getTime();
    var diff = parseInt((fechaFin - fechaInicio)/(1000*60*60*24)+1);
    var monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio","Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

    if(!$scope.renovarFlag){
      var DateFin = new Date(infoService.suscripcion.finSuscripcion);
      $scope.MesVencimiento = monthNames[DateFin.getMonth()];
      $scope.yearVencimiento = DateFin.getFullYear();
      diff = DateFin.getDate()+1;
    }

    if(diff>0){
      if(String(diff).length<3){
        if(String(diff).length>1){
          $scope.numberDate1 = String(diff).charAt(0);
          $scope.numberDate2 = String(diff).charAt(1);
        }else {
          $scope.numberDate2 = String(diff).charAt(0);
        }
      } else{
        $scope.numberDate1 = 9;
        $scope.numberDate2 = 9;
      }
    } else {
      $scope.numberDate1 = 0;
      $scope.numberDate2 = 0;
    }

    if (!$scope.$$phase) $scope.$apply();
  };

  $scope.comprar = function(){
    if($rootScope.networkStatusConnection)
       $location.path("/suscripcion_compra");
    else
       $scope.messageShow("Es necesario tener conexión a internet para este módulo.",2000);
  };

  $scope.despues = function(){
    $location.path("/home");
  };

  /*
  * Cuando el documento este listo, generar las cargas de documentos y otros archivos
  */
  angular.element(document).ready(function() {
    if(infoService.suscripcion)
       $scope.getDiasFaltantes();
  });

}]);
