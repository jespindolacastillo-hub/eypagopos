app.controller('planesTelcelController', function($scope, $location, $rootScope){

    $rootScope.direccion = $location.path();
 
    $scope.nombreUsuario = "";
    $scope.telefonoUsuario = "";
    $scope.correoUsuario = "";
    $scope.tipoPlan ="Hasta $399";
    $scope.sectionSelect = 0;

    $scope.enviarSolicitud = function(){
        if($rootScope.networkStatusConnection){
        var msgError = null;
        if(!(String($scope.telefonoUsuario).length  == 10)){
            msgError = "El número de telefono es incorrecto.";
        }

        if(!($scope.nombreUsuario.length  > 0 && $scope.nombreUsuario)){
            msgError = "El Nombre es obligatorio";
         }
         
         if(msgError == null){
            var obj = {
                'tipoEnvio'    :  1,
                'modulo'       :  "PlanesTelcel",
                'fechaEnvio'   :  $scope.formatDate(new Date(),"yyyy-mm-dd hh:mm:ss"),
                'status'       :  1,
                'info'         :  JSON.stringify({'nombre':$scope.nombreUsuario,'telefono':$scope.telefonoUsuario,'correo':($scope.correoUsuario ? $scope.correoUsuario:''),'plan':$scope.tipoPlan}),
                'claveFormato' :  "PlanesTelcelVM",
                'referencia'   :  'example@telcel.mx',
                'idTienda'     :  String(idTienda),
                'movilId'      :  infoService.idUsuarioOrigen
         };

         var newKey = firebase.database().ref("envioMensajeria").push().key;
         firebase.database().ref("envioMensajeria/"+newKey).set(obj);
         $scope.messageShow("Su solicitud ha sido enviada exitosamente. En breve un ejecutivo Telcel se comunicará contigo.");
         } else {
            $scope.messageShow(msgError);
         }
      } else {
        $scope.messageShow("Por favor verifica tu conexión a Internet.");
     }
    }

    //Método que formatea un objeto date, recibe el formato y el date, regresa un string
    $scope.formatDate = function(date, format){
        var fechaFormateada = "No se encontró formato";
        var anio = date.getFullYear();
        var mes = date.getMonth() + 1;
        if(mes<10){
            mes = "0" + mes;
        }
        var dia = date.getDate();
        if(dia<10){
            dia = "0" + dia;
        }
        var hora = date.getHours();
        if(hora<10){
            hora = "0" + hora;
        }
        var minutos = date.getMinutes();
        if(minutos<10){
            minutos = "0" + minutos;
        }
        var segundos = date.getSeconds();
        if(segundos<10){
            segundos = "0" + segundos;
        }

        //Agregar cualquier formato
        switch(format){
            case "yyyy/mm/dd":{
                fechaFormateada = anio + "/" + mes + "/" + dia;
                break;
            }
            case "yyyy-mm-dd":{
                fechaFormateada = anio + "-" + mes + "-" + dia;
                break;
            }
            case "yyyy-mm-dd hh:mm:ss":{
                fechaFormateada = anio + "-" + mes + "-" + dia + " " + hora + ":" + minutos + ":" + segundos;
                break;
            }
        }

        return fechaFormateada;
    };
           
    $scope.openSection = function(section){
      if($scope.sectionSelect != section){
        $scope.sectionSelect = section;
      } else {
          $scope.sectionSelect = 0;
      }
      if (!$scope.$$phase) $scope.$apply();
    }

});