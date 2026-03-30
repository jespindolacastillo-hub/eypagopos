app.controller('recarga_tarjetas_controller',['$scope','$location','$rootScope','$recursosVM','configAnalytics', function($scope, $location, $rootScope,$recursosVM,configAnalytics){

   $scope.tarjetasArray=[];

   $scope.statusDescArray=["SolicitudToken","En Validacion","Activo","Rechazada","Bloqueada","Baja"];

    $scope.getCatalogoRecargas = function() {

      $('#modalLoading').modal('show');
       var failFunction = function(msg){
         $('#modalLoading').modal('hide');
          if(msg)
          $scope.messageShow(msg);
       };

      	var refRecargaGrupo = firebase.database().ref("Tiendas/" + idTienda + "/configuraciones/grupoRecargaBolsa");
      	refRecargaGrupo.once("value",function(snapshot){

      	   if(snapshot.exists()){
      				var grupoCatalgo=snapshot.val();
              var refCatalogo = firebase.database().ref("limitesRecargaBolsa/"+grupoCatalgo);
              refCatalogo.once("value",function(snapshot){

            	   if(snapshot.exists()){
            				$scope.catalogosArray=snapshot.val();
                    var refComision = firebase.database().ref("catalogos/" + infoService.idAppMovil + "/comisiones/ATM/0");
                    refComision.once("value",function(snapshot){

                  	   if(snapshot.exists()){
                          $scope.dataComisionRecarga=snapshot.val();
                          $('#modalLoading').modal('hide');
                          $scope.getTarjetas();
                       } else {
                         failFunction();
                       }

            	      });
            	   } else {
                   failFunction();
                 }

      	      });
           } else {
             failFunction();
           }

      	});
    };
    if($rootScope.networkStatusConnection)
    $scope.getCatalogoRecargas();

    $scope.getTarjetas = function(){

      $.each($rootScope.tarjetasMonedero,function(index,value){
           let tarjeta = $recursosVM.divideTarjeta(index);
           if(tarjeta.status !== 6){
             value.numTarjeta = index;
             value.inicioTarjeta= tarjeta.inicio.substr(0, 4);
             value.tarjetaInicio = tarjeta.inicio;
             value.tarjetaFin = tarjeta.fin;
             value.status_desc = $scope.statusDescArray[value.status-1];
             $scope.tarjetasArray.push(value);
           }
       });

      if (!$scope.$$phase) $scope.$apply();
    };

   $scope.openRecargaModal= function(tarjeta = null){
      if(tarjeta != null)
         $scope.formulario=tarjeta;
      else
         $('#modalErrorTransaction').modal('hide');

      $scope.formulario.monto="";
      $scope.formulario.cvv="";
      $scope.formulario.digitosTarjeta="";
      $scope.formulario.nombre = "";
      if (!$scope.$$phase) $scope.$apply();
      $('#modalRecargaMonedero').modal('show');
   };


        $scope.validarDatosCard= function(){
           if(String($scope.formulario.digitosTarjeta).length !== 4){
              $scope.messageShow("Verifica los 4 digitos de la Tarjeta.");
           } else if($scope.formulario.monto <= 0 || $scope.formulario.monto === ""){
              $scope.messageShow("Verifica la cantidad de la recarga.");
           } else if(String($scope.formulario.cvv).length < 3 || String($scope.formulario.cvv).length > 4){
              $scope.messageShow("Verifica el CVV.");
           }
           // else if($scope.formulario.nombre == "" || String(String($scope.formulario.nombre).trim()).split(' ').length==1){
           //    $scope.messageShow("Verifica el nombre, debe ser nombre completo.");
           // }
           else{
             $scope.modalComision();
           }
        };

        $scope.modalComision = function() {
          $rootScope.blockBackkeyDown = true;
          $rootScope.blockBackkeyDownAccion = 11;
          $scope.comisionRecarga = 0;
          if($scope.dataComisionRecarga.condicionCliente > 0){
            if(parseInt($scope.formulario.monto) < $scope.dataComisionRecarga.condicionCliente)
            {
              $scope.comisionRecarga = $scope.dataComisionRecarga.comisionCliente;
            }
            else {
              $scope.comisionRecarga = ($scope.dataComisionRecarga.porcentajeComison/100)*parseInt($scope.formulario.monto);
            }
          }
          else {
            if($scope.dataComisionRecarga.comisionCliente > 0){
                $scope.comisionRecarga = $scope.dataComisionRecarga.comisionCliente;
            }
            else if($scope.dataComisionRecarga.porcentajeComison >0)
            {
                $scope.comisionRecarga = ($scope.dataComisionRecarga.porcentajeComison/100)*parseInt($scope.formulario.monto);
            }
          }
          $scope.totalRecargaME = parseInt($scope.comisionRecarga) + parseInt($scope.formulario.monto);
          if (!$scope.$$phase) $scope.$apply();
          $('#modal-comisionRecarga').modal('show').on('hidden.bs.modal', function () {
              $rootScope.blockBackkeyDown = false;
          });
        };

        $scope.recargarTarjeta2 = function() {
          setPublicKey(keyConekta);
          var successResponseHandlerConekta = function(token) {
            $scope.reportarRecargarTarjeta(token);
            // Do something on sucess
            // you need to send the token to the backend.
          };
          var errorResponseHandlerConekta = function(error) {
            $scope.reportarRecargarTarjeta("");
            console.log("Error",error);
            // Do something on error
          };
          var tokenParamsConekta = {
            "card": {
              "number": $scope.formulario.tarjetaInicio+$scope.formulario.digitosTarjeta+$scope.formulario.tarjetaFin,
              "name": $scope.formulario.nombre,
              "exp_year": "20"+String($scope.formulario.fecha_expiracion).split('/')[1],
              "exp_month": String($scope.formulario.fecha_expiracion).split('/')[0],
              "cvc": String($scope.formulario.cvv)
              // "address": {
              //     "street1": "Calle 123 Int 404",
              //     "street2": "Col. Condesa",
              //     "city": "Ciudad de Mexico",
              //     "state": "Distrito Federal",
              //     "zip": "12345",
              //     "country": "Mexico"
              //  }
            }
          };
          createTokenConekta(tokenParamsConekta, successResponseHandlerConekta, errorResponseHandlerConekta);
        }
        $scope.recargarTarjeta = function(tokenConekta) {

          var failFunction = function(msg){
      				if(msg)
      				$scope.messageShow(msg);
              $('#modalLoading').modal('hide');
              $('#modalRecargaMonedero').modal('hide');
              $('#modalErrorTransaction').modal('show');              
      		};

          var serviceSuccess  =function(recargarTarjeta){
               $scope.voucher = JSON.parse(recargarTarjeta).Transaccion;
               if (!$scope.$$phase) $scope.$apply();
               $('#modalRecargaMonedero').modal('hide');
               $('#modalLoading').modal('hide');
               if($scope.voucher.Approved){
                 $('#modalRecargaMonederoSuccess').modal('show');
               }else {
                  failFunction("Tarjeta Rechazada.");
               }

      		};

        var successTransaction = function(objService){
           if(objService.response.error && objService.response.error != "false"){
              failFunction("¡Error "+objService.response.idError+"! "+objService.response.msg);
           } else {
              desencriptarThread(objService.response.msg,serviceSuccess, failFunction, null, null, infoService.key);
         }
       };

        var fSuccess = function(ContEncripter){
              var requestFC = {"request":
                          {
                            "cont":ContEncripter,
                            "param":$scope.param,
                            "@xmlns": "http://xml.netbeans.org/schema/genericEntranceSchema"
                          }
                };
            servicioPOSTMovil(JSON.stringify(requestFC),successTransaction,failFunction,"Recarga BE con Tarjeta");
      };

        var functionSuccess = function(param){
         $scope.param = param;
         var total =  parseInt($scope.comisionRecarga) + parseInt($scope.formulario.monto);
         var cont= {
                "Transaccion":{
                  "InfoTransaccion":{
                        "name":"",
                        "type": "ERM",
                        "idTipoPago": "2",
                        "idTransSwitch":generateIdTransaction(infoService.idUsuarioOrigen)
                      },
                        "versionComisiones":versionComisiones,
                        "TransType":"Auth",
                        "idUsuarioOrigen":infoService.idUsuarioOrigen,
                        "aliasUsuarioOrigen":infoService.alias,
                        "Number": $scope.formulario.tarjetaInicio+$scope.formulario.digitosTarjeta+$scope.formulario.tarjetaFin,
			                  "Expires": $scope.formulario.fecha_expiracion,
			                  "subTotal": String($scope.formulario.monto),
			                  "Comision": $scope.comisionRecarga+".00",
			                  "Total": String(total),
		                  	"idTransSwitchToCancel": generateIdTransaction(infoService.idUsuarioOrigen),
		                  	"track2": $scope.formulario.tarjetaInicio+$scope.formulario.digitosTarjeta+$scope.formulario.tarjetaFin,
			                  "idShopper": "0",
			                  "lealtadId": "0",
			                  "ventaId": "0",
			                  "CVV": String($scope.formulario.cvv),
                        "tokenConekta":tokenConekta
                  }
              };

            encriptarThread(JSON.stringify(cont),fSuccess, failFunction, null, "",  infoService.key);
          };
              $('#modal-comisionRecarga').modal('hide');
              $( ".download_text" ).html( "Recargando Tarjeta..." );
  		        $('#modalLoading').modal('show');
              getNewParamMovilServiceThread(failFunction,functionSuccess);

        };

        $scope.confirmarBaja= function(numTarjeta){
          $scope.indexDelete = numTarjeta;
          if (!$scope.$$phase) $scope.$apply();
          $('#modal-eliminarConfirm').modal('show');
        };

        $scope.bajaTarjeta = function() {
          var numTarjeta = $scope.indexDelete;

          var failFunction = function(msg){
      				if(msg)
      				$scope.messageShow(msg);
              $('#modalLoading').modal('hide');
      		};

          var serviceSuccess  =function(recargarTarjeta){
               $scope.messageShow("Tarjeta eliminada.");
               $('#modal-eliminarConfirm').modal('hide');
               $('#modalLoading').modal('hide');
               var index = $scope.tarjetasArray.map(function(tarjeta) { return tarjeta.numTarjeta; }).indexOf(numTarjeta);
                $scope.tarjetasArray.splice(index, 1);
                if (!$scope.$$phase) $scope.$apply();
      		};

        var successTransaction = function(objService){
           if(objService.Response.error && objService.Response.error != "false"){
              failFunction("¡Error "+objService.Response.idError+"! "+objService.Response.msg);
           } else {
              serviceSuccess(objService.Response.msg);
         }
       };

  		     $('#modalLoading').modal('show');
           var requestFC = {"Request":
                          {
                            "idTienda":parseInt(idTienda),
                            "numTarjeta":numTarjeta
                          }
                };
            servicioPOSTBajaTarjeta(JSON.stringify(requestFC),successTransaction,failFunction,"Baja Tarjeta");
        };
}]);
