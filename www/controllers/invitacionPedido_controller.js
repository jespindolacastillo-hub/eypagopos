app.controller('invitarPedidoController', ['$scope', '$location', '$rootScope', '$recursosVM', '$modalVM', '$Validate', 'Socialshare', '$serviceOrder', function ($scope, $location, $rootScope, $recursosVM, $modalVM, $Validate, Socialshare, $serviceOrder) {
   $rootScope.direccion = $location.path();
   $scope.showOptionSend = false;
   $scope.celphone = "";

   $rootScope.backHeader = function () {
      window.location = "#home";
   }

   $scope.initController = function () {
      $scope.getURLToShare();
   };

   //Altura por porcentaje en un id
   $scope.getHeightHeaderPorcentageCenter = function (porcentage, classElement) {
      var height = $(window).height();
      var divHeader = 66;
      var divFooter = 110;
      var divPorcentageTotal = height - (divHeader + divFooter);
      var divCalculatePorcentage = divPorcentageTotal * (porcentage / 100);
      $("." + classElement).css("height", divCalculatePorcentage + "px");
   }

   //Función para validar teléfono en invitación
   $scope.invitarCliente = function () {
      if ($scope.celphone && $scope.celphone.length == 10) {
         document.activeElement.blur();
         var functionErrorService = function (err) {
            $('#modalLoadingPedidos').modal('hide');
            $scope.messageShow(err);
         }
         $(".download_text").html("Registrando número de celular.");
         $('#modalLoadingPedidos').modal('show');
         $serviceOrder.inviteO2go($scope.celphone).then(
            function (objService) {
               if (objService && objService == "OK") {
                  $('#modalLoadingPedidos').modal('hide');
                  $scope.showOptionSend = true;
               } else {
                  functionErrorService("Respuesta inesperada del servicio.");
               }
            },
            functionErrorService
         ).catch(functionErrorService);

      } else {
         $scope.messageShow("Ingresa un celular valido");
      }
   }

   //Función para cerrar invitación
   $scope.cerrarInvitarCliente = function () {
      $scope.celphone = "";
      $scope.showOptionSend = false;
   }

   $scope.messageShare = "";
   $scope.urlToShare = "";

   $scope.getURLToShare = function(){
       if($scope.configuracionesGlobales && $scope.configuracionesGlobales.msgO2GO){
          if($scope.configuracionesGlobales.msgO2GO != localStorage.getItem("msgO2GO")){
             localStorage.setItem("msgO2GO", $scope.configuracionesGlobales.msgO2GO);
          }
          $scope.messageShare = $scope.configuracionesGlobales.msgO2GO;
       } else if(localStorage.getItem("msgO2GO") && localStorage.getItem("msgO2GO") != ''){
         $scope.messageShare = localStorage.getItem("msgO2GO");
       }

       if($scope.configuracionesGlobales && $scope.configuracionesGlobales.urlO2GO){
         if($scope.configuracionesGlobales.urlO2GO != localStorage.getItem("urlO2GO")){
            localStorage.setItem("urlO2GO", $scope.configuracionesGlobales.urlO2GO);
         }
         $scope.urlToShare = $scope.configuracionesGlobales.urlO2GO;
      } else if(localStorage.getItem("urlO2GO") && localStorage.getItem("urlO2GO") != ''){
        $scope.urlToShare = localStorage.getItem("urlO2GO");
      }
   };


   $scope.shareFBM = function () {
      appAvailability.check(
         'com.facebook.orca', // URI Scheme
         function () {  // Success callback
            Socialshare.share({
               'provider': 'fb-messenger',
               'attrs': {
                  'socialshareUrl': $scope.messageShare + " " + $scope.urlToShare
               }
            });
         },
         function () {  // Error callback
            window.open("market://details?id=com.facebook.orca", "_system");
         }
      );
   };

   $scope.shareWA = function () {
      appAvailability.check(
         'com.whatsapp', // URI Scheme
         function () {  // Success callback
            Socialshare.share({
               'provider': 'whatsapp',
               'attrs': {
                  'socialshareUrl': $scope.urlToShare,
                  'socialshareText': $scope.messageShare
               }
            });
         },
         function () {  // Error callback
            window.open("market://details?id=com.whatsapp", "_system");
         }
      );
   };

   $scope.shareTelegram = function () {
      appAvailability.check(
         'org.telegram.messenger', // URI Scheme
         function () {  // Success callback
            var href = 'tg://msg?text=' + encodeURIComponent($scope.messageShare) + '%0A' + encodeURIComponent($scope.urlToShare);
            window.open(href, "_system");
         },
         function () {  // Error callback
            window.open("market://details?id=org.telegram.messenger", "_system");
         }
      );

   };

   $scope.shareSMS = function () {
      Socialshare.share({
         'provider': 'sms',
         'attrs': {
            'socialshareUrl': $scope.urlToShare,
            'socialshareText': $scope.removeAcents($scope.messageShare)
         }
      });
   };

   $scope.removeAcents = function (texto) {
      texto = texto.replace(/[áàäâ]/g, "a");
      texto = texto.replace(/[éèëê]/g, "e");
      texto = texto.replace(/[íìïî]/g, "i");
      texto = texto.replace(/[óòôö]/g, "o");
      texto = texto.replace(/[úùüü]/g, "u");
      return texto;
   };

   $rootScope.backHeaderOrderInvitacion = function(){
        
      //Función en panel de configuración
      if(!$scope.showOptionSend){ //Configuración de pedido
         window.location = "#home";
      }else{
         $scope.cerrarInvitarCliente();
      }
   }

   angular.element(document).ready(function () {
      $scope.initController();
   });
}]);
