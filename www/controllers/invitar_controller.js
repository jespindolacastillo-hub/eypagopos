app.controller('invitarController', ['$scope', '$location', '$rootScope', '$recursosVM','$modalVM','$Validate','Socialshare', function($scope, $location, $rootScope, $recursosVM,$modalVM,$Validate,Socialshare) {
   $rootScope.direccion = $location.path();
   $rootScope.viewSidebar = true;
   $rootScope.backHeader=function(){
      window.location = "#home";
   }

   //Init var
   $scope.shareCode = "";
   $scope.urlToShare ="";
   $scope.messageShare = "";
   $scope.montoPremio = "";

   $scope.getURLToShare = function(){
     $( ".download_text" ).html( "Consultando código..." );
     $('#modalLoading').modal('show');
     firebase.database().ref("configuraciones/invitaciones/EyPagoPOS").once("value",function(snaps){
       if (snaps.exists()) {
          $scope.urlBase = snaps.val().urlBase;
          $scope.messageShare = snaps.val().mensaje;
          $scope.montoPremio = snaps.val().montoPremio;
          if (!$scope.$$phase) $scope.$apply();
          $scope.getCode();
       } else{
          $('#modalLoading').modal('hide');
       }
     });
   };

   $scope.getCode = function (){
     var failFunction = function(msg){
        if(msg) $scope.messageShow("$scope.getCode ERROR "+msg);
        $('#modalLoading').modal('hide');
     };

     var encriptSuccess = function(contenidoCifrado){

       var functionSuccess = function(objService){
           if(objService.response.isError){
               failFunction(objService.response.idError +"-"+objService.response.mensaje);
           } else {
               console.log("$scope.getCode "+objService.response.mensaje);
                $scope.shareCode = objService.response.mensaje;
                $scope.messageShare = $scope.messageShare.replace("#code", objService.response.mensaje);
                $scope.urlToShare=$scope.urlBase+"?codigo="+objService.response.mensaje;
                if (!$scope.$$phase) $scope.$apply();
                $('#modalLoading').modal('hide');
           }
       };

       var request = {
         'request': {
             'contenido':contenidoCifrado
         }
       };

       console.log(JSON.stringify(request));
       getMyShareCode(JSON.stringify(request),functionSuccess,failFunction);
     };

     var cont = {
       'id_usuario_origen':parseInt(infoService.idUsuarioOrigen),
       'id_usuario_movil':parseInt(infoService.idTienda),
       'id_app':idAppMovil
     };
    console.log(JSON.stringify(cont));
     encriptarThread(JSON.stringify(cont),encriptSuccess, failFunction, null, "",false);
   };

   $scope.shareWA = function(){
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

   $scope.shareFBM = function(){
     appAvailability.check(
        'com.facebook.orca', // URI Scheme
        function() {  // Success callback
          Socialshare.share({
            'provider': 'fb-messenger',
            'attrs': {
              'socialshareUrl':  $scope.messageShare+$scope.urlToShare
            }
         });
       },
       function() {  // Error callback
          window.open("market://details?id=com.facebook.orca","_system");
      }
    );
   };

   $scope.shareSMS = function(){
     Socialshare.share({
       'provider': 'sms',
       'attrs': {
         'socialshareUrl':  $scope.urlToShare,
         'socialshareText': $scope.removeAcents($scope.messageShare)
       }
    });
   };

   $scope.shareTelegram = function(){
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

   $scope.removeAcents = function(texto){
       texto = texto.replace(/[áàäâ]/g, "a");
       texto = texto.replace(/[éèëê]/g, "e");
       texto = texto.replace(/[íìïî]/g, "i");
       texto = texto.replace(/[óòôö]/g, "o");
       texto = texto.replace(/[úùüü]/g, "u");
       return texto;
   };

   angular.element(document).ready(function() {
      $scope.getURLToShare();
   });
}]);
