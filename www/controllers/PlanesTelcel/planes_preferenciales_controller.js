app.controller('planesPreferencialesController', function($scope, $location, $rootScope){
  $rootScope.direccion = $location.path();

       $scope.selected = {};
       $scope.selected.idEstado = "";
       $scope.showProx = false;
       $scope.estadosDisp = ["7","11","14","17"];
       $scope.ciudades=[
         {'estado':'Aguascalientes','idEstado':'1'},
         {'estado':'Baja California','idEstado':'2'},
         {'estado':'Baja California Sur','idEstado':'3'},
         {'estado':'Campeche','idEstado':'4'},
         {'estado':'Chiapas','idEstado':'5'},
         {'estado':'Chihuahua','idEstado':'6'},
         {'estado':'Ciudad de México','idEstado':'7'},
         {'estado':'Coahuila','idEstado':'8'},
         {'estado':'Colima','idEstado':'9'},
         {'estado':'Durango','idEstado':'10'},
         {'estado':'Estado de México','idEstado':'11'},
         {'estado':'Guanajuato','idEstado':'12'},
         {'estado':'Guerrero','idEstado':'13'},
         {'estado':'Hidalgo','idEstado':'14'},
         {'estado':'Jalisco','idEstado':'15'},
         {'estado':'Michoacán','idEstado':'16'},
         {'estado':'Morelos','idEstado':'17'},
         {'estado':'Nayarit','idEstado':'18'},
         {'estado':'Nuevo León','idEstado':'19'},
         {'estado':'Oaxaca','idEstado':'20'},
         {'estado':'Puebla','idEstado':'21'},
         {'estado':'Querétaro','idEstado':'22'},
         {'estado':'Quintana Roo','idEstado':'23'},
         {'estado':'San Luis Potosí','idEstado':'24'},
         {'estado':'Sinaloa','idEstado':'25'},
         {'estado':'Sonora','idEstado':'26'},
         {'estado':'Tabasco','idEstado':'27'},
         {'estado':'Tamaulipas','idEstado':'28'},
         {'estado':'Tlaxcala','idEstado':'29'},
         {'estado':'Veracruz','idEstado':'30'},
         {'estado':'Yucatán','idEstado':'31'},
         {'estado':'Zacatecas','idEstado':'32'}
       ];
       $scope.validarEstado = function(){
         for(var positionEstados = 0;$scope.estadosDisp.length > positionEstados ;positionEstados++){
            if($scope.selected.idEstado.idEstado == $scope.estadosDisp[positionEstados]){
                $location.path('/planesTelcel');
            } else{
                if($scope.estadosDisp.length == positionEstados+1){
                  $scope.showProx = true;
                }
            }            
        }
         if (!$scope.$$phase) $scope.$apply();
       };
   });
