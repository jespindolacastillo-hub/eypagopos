app.controller('suscripcionCompra_controller', ['$scope', '$location', '$rootScope','$recursosVM',function($scope, $location, $rootScope,$recursosVM) {
   $rootScope.direccion = $location.path();
   $rootScope.blockBackkeyDown = true;
   $scope.metodoPago ="me";
   $scope.campania = [];
   $scope.planSelected = null;
   $scope.comisionRecarga = 0;
   $scope.MesVencimiento = "";
   $scope.yearVencimiento = "";
   $scope.diaVencimiento = "";
   $scope.renovacionAut = false;
   $scope.datosTarjeta = {
     'digitosTarjeta':'',
     'Expire':'',
     'cvv':''
     };
  var monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio","Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

    $scope.getCampania = function(){
       $( ".download_text" ).html( "Actualizando información" );
      $('#modalLoading').modal('show');
      if(infoService.suscripcion){
        firebase.database().ref("suscripciones/campanias/"+infoService.suscripcion.campania+"/planes/").once('value', function(snap){
          if (snap.exists()){
            var campania = snap.val();
            $.each(campania,function(index,value){
              value.index = index;
              $scope.campania.push(value);
            });
            $scope.getComision();
            if (!$scope.$$phase) $scope.$apply();
          } else {
            $('#modalLoading').modal('hide');
          }
        });
      } else {
        firebase.database().ref("suscripciones/campaniaActiva").once('value', function(snap){
          if (snap.exists()){
            infoService.suscripcion = {
              'campania' : snap.val(),
              'esVigente' : false
            };

            firebase.database().ref("suscripciones/campanias/"+infoService.suscripcion.campania+"/planes/").once('value', function(snap){
              if (snap.exists()){
                var campania = snap.val();
                $.each(campania,function(index,value){
                  //console.log("Pantalla a validar",value);
                  value.index = index;
                  $scope.campania.push(value);
                });
                $scope.getComision();
                if (!$scope.$$phase) $scope.$apply();
              } else {
                $('#modalLoading').modal('hide');
              }
            });
          } else {
            $('#modalLoading').modal('hide');
          }
        });
      }

    };

    $scope.getComision = function(){
      var refComision = firebase.database().ref("catalogos/STC/0/comisionCliente");
      refComision.once("value",function(snapshot){
         if(snapshot.exists()){
            $scope.comisionRecarga=snapshot.val();
         }
         $('#modalLoading').modal('hide');
      });
    }

    $scope.setPlanSelected = function(plan){
       $scope.renovacionAut = false;
       document.getElementById("renovacionCheck").checked = false;
       document.getElementById("renovacionCheckTPV").checked = false;
       $scope.planSelected = plan;
       if (!$scope.$$phase) $scope.$apply();
       console.log(plan);
    };

     /**
     * Pago suscripción Monedero Electronico
     objectService:
     {
        total:100.00,
        subTotal:100.00,
        comision: "0.0",
        suscripcion: {
          campania: "campaniaA",
          plan:"planC",
          costo:50,
          meses:3,
          tiposSuscripcion:"basica/media/completa",
          finSuscripcion:"2019-08-28",
          "renovacion":1/0
        }
     }
     **/

     $scope.paymentSubscriptionME = function(objectService, callbackSuccessSubscription)
     {
         var failFunction = function(msg) {
           $('#modalLoading').modal('hide');
             if (msg)
                 $scope.messageShow(msg);
         };

         var functionParam = function(param) {


             var cont = {
               "Transaccion": {
                            "InfoTransaccion":
                                              {
                                                "name": "",
                                                "type": "SME",
                                                "idTipoPago": "5",
                                                "idTransSwitch": generateIdTransaction(infoService.idUsuarioOrigen)
                                              },
                            "idUsuarioOrigen": infoService.idUsuarioOrigen,
                            "aliasUsuarioOrigen": infoService.alias,
                            "subTotal": objectService.subTotal,
                            "Comision": objectService.comision,
                            "Total": objectService.total,
                            "suscripcion": {
                              "campania": objectService.suscripcion.campania,
                              "plan": objectService.suscripcion.plan,
                              "costo": objectService.suscripcion.costo,
                              "meses": objectService.suscripcion.meses,
                              "tiposSuscripcion": objectService.suscripcion.tiposSuscripcion,
                              "finSuscripcion": objectService.suscripcion.finSuscripcion,
                              "renovacion": (objectService.suscripcion.renovacionAutomatica?1:0),
                              "idApp": infoService.idAppMovil
                            }
                        }
             };
             console.log("cont",cont);
             var infoObject = {};
             infoObject.param = param;
             infoObject.failFunction = failFunction;
             var fSuccess = function(contEncripter, info) {

                 var requestSME = {
                     "request": {
                         "param": info.param,
                         "cont": contEncripter,
                         "@xmlns": "http://xml.netbeans.org/schema/genericEntranceSchema"
                     }
                 };

                 var successTransactionSME = function(objService) {
                     if(objService.response.error && objService.response.error != "false"){
                        $scope.errorSuscripcion = objService.response.msg;
                        $('#modalLoading').modal('hide');
                        $("#modal-ErrorSuscripcion").modal("show");
                        if (!$scope.$$phase) $scope.$apply();
                        // info.failFunction("¡Error "+objService.response.idError+"! "+objService.response.msg);
                     } else {

                         /* Desencriptar */
                         var fSuccessD = function(respMsgDese) {
                            $('#modalLoading').modal('hide');
                             callbackSuccessSubscription(respMsgDese);
                         }; //Fin fSuccessD
                         desencriptarThread(objService.response.msg, fSuccessD, info.failFunction, null, "", infoService.key);

                     } //fin else error
                 };
                 servicioPOSTMovil(JSON.stringify(requestSME),successTransactionSME,info.failFunction,"Suscripción Monedero Electronico");
             } // fSuccess
             encriptarThread(JSON.stringify(cont), fSuccess, failFunction, infoObject, "", infoService.key);
         }; //FIn function param
         $( ".download_text" ).html( "Generando Pago" );
         $('#modalLoading').modal('show');
         getNewParamServiceThread(failFunction, functionParam,keytransactionMovile);

     }


     /*
     * Pago suscripción tarjeta
     objectService:
     {
        TransType:"Auth/Reverso",
        Number:"39824798342342",
        Expires: "10/21",
        subTotal: "100.00",
        Comision: "12.00",
        Total: "112.00",
        idTransSwitchToCancel: "21359014888105517091443118257",
        CVV : "213",
        suscripcion: {
          campania: "campaniaA",
          plan:"planC",
          costo:50,
          meses:3,
          tiposSuscripcion:"basica/media/completa",
          finSuscripcion:"2019-08-28",
          "renovacion":0
        }

     }
     */
     $scope.paymentSubscriptionTC = function(objectService, callbackSuccessSubscription)
     {
         var failFunction = function(msg) {
             $('#modalLoading').modal('hide');
             if (msg)
                 $scope.messageShow(msg);
         };

         var functionParam = function(param) {


             var cont = {
               "Transaccion": {
                            "InfoTransaccion":
                                              {
                                                "name": "",
                                                "type": "STC",
                                                "idTipoPago": "2",
                                                "idTransSwitch": generateIdTransaction(infoService.idUsuarioOrigen)
                                              },
                            "versionComisiones" : versionComisiones,
                            "TransType":objectService.TransType,
                      			"idUsuarioOrigen": infoService.idUsuarioOrigen,
                      			"aliasUsuarioOrigen": infoService.alias,
                      			"Number": objectService.Number,
                      			"Expires": objectService.Expires,
                      			"subTotal": objectService.subTotal,
                      			"Comision": objectService.Comision,
                      			"Total": objectService.Total,
                      			"idTransSwitchToCancel": objectService.idTransSwitchToCancel,
                      			"track2": objectService.Number,//Validar
                      			"idShopper": "0",
                      			"lealtadId": "0",
                      			"ventaId": "0",
                      			"CVV": objectService.CVV,
                      			"suscripcion": {
                      				"campania": objectService.suscripcion.campania,
                      				"plan":objectService.suscripcion.plan,
                      				"costo":objectService.suscripcion.costo,
                      				"meses":objectService.suscripcion.meses,
                      				"tiposSuscripcion":objectService.suscripcion.tiposSuscripcion,
                      				"finSuscripcion":objectService.suscripcion.finSuscripcion,
                              "renovacion": (objectService.suscripcion.renovacionAutomatica?1:0),
                      				"idApp": 36
                      			}
                        }
             };
             console.log("cont",cont);
             var infoObject = {};
             infoObject.param = param;
             infoObject.failFunction = failFunction;
             var fSuccess = function(contEncripter, info) {

                 var requestSME = {
                     "request": {
                         "param": info.param,
                         "cont": contEncripter,
                         "@xmlns": "http://xml.netbeans.org/schema/genericEntranceSchema"
                     }
                 };

                 var successTransactionSME = function(objService) {
                     if(objService.response.error && objService.response.error != "false"){
                       $scope.errorSuscripcion = objService.response.msg;
                       $('#modalLoading').modal('hide');
                       $("#modal-ErrorSuscripcion").modal("show");
                       if (!$scope.$$phase) $scope.$apply();
                        // info.failFunction("¡Error "+objService.response.idError+"! "+objService.response.msg);
                     } else {

                         /* Desencriptar */
                         var fSuccessD = function(respMsgDese) {
                            var objSuccess = JSON.parse(respMsgDese).Transaccion;
                            if(objSuccess.Approved){
                              $('#modalLoading').modal('hide');
                              callbackSuccessSubscription(objSuccess);
                            }else {
                               info.failFunction("Transacción Rechazada.");
                            }
                         }; //Fin fSuccessD
                         desencriptarThread(objService.response.msg, fSuccessD, info.failFunction, null, "", infoService.key);

                     } //fin else error
                 };
                 servicioPOSTMovil(JSON.stringify(requestSME),successTransactionSME,info.failFunction,"Suscripción Monedero Electronico");
             } // fSuccess
             encriptarThread(JSON.stringify(cont), fSuccess, failFunction, infoObject, "", infoService.key);
         }; //FIn function param
          $( ".download_text" ).html( "Generando Pago" );
         $('#modalLoading').modal('show');
         getNewParamServiceThread(failFunction, functionParam,keytransactionMovile);
   };

   $scope.confirmarSuscripcion = function()
   {
     if($scope.metodoPago === "me"){
       $("#modal-SuscripcionMonedero").modal("show");
     }
     else {
       if($scope.datosTarjeta.digitosTarjeta.length === 16 && String($scope.datosTarjeta.Expire).length === 4 && String($scope.datosTarjeta.cvv).length > 2){
         $scope.totalRecargarSuscripcionTC = $scope.planSelected.costo+$scope.comisionRecarga;
         $('#modalPagoConTarjeta').modal('hide');
         $("#modal-SuscripcionTC").modal("show");
       }
       else {
         $scope.messageShow('Completa el formulario.');
       }
     }
   }

   $scope.comprarSuscripcion=function(){
      if($scope.planSelected !== null){
            var fechaFin = null;
		        if(infoService.suscripcion.esVigente){
          			var fechaf = infoService.suscripcion.finSuscripcion.split("-");
          			var y = fechaf[0];
          			var m = fechaf[1]-1;
          			var d = fechaf[2];
          			fechaFin = new Date(y, m, d);
		        }else{
                fechaFin = new Date();
            }
            fechaFin.setMonth(fechaFin.getMonth()+$scope.planSelected.meses);
            $scope.fechaFin = $recursosVM.formatDatetoString(fechaFin,'yyyy-mm-dd');
            $scope.MesVencimiento = monthNames[fechaFin.getMonth()];
            $scope.yearVencimiento = fechaFin.getFullYear();
            $scope.diaVencimiento = fechaFin.getDate();

            if($scope.metodoPago === "me"){
                $scope.confirmarSuscripcion();
            } else {
                $('#modalPagoConTarjeta').modal('show');
            }
        } else{
            $scope.messageShow('Selecciona un plan.');
        }
   };

   $scope.renovarSuscripcion = function(){
     var renovarSuscripcion = {
       'campania': infoService.suscripcion.campania,
       'plan': $scope.planSelected.index,
       'inicioSuscripcion':(infoService.suscripcion.esVigente) ? infoService.suscripcion.inicioSuscripcion:$recursosVM.formatDatetoString(new Date(),'yyyy-mm-dd'),
       'finSuscripcion':$scope.fechaFin,
       'esVigente':true,
       'verModalRenovacion':false,
       'tipoSuscripcion':'Completa',
       'renovacionAutomatica':$scope.renovacionAut
     };
     infoService.suscripcion = renovarSuscripcion;
     $rootScope.suscripcionVigente=true;
     localStorage.setItem("suscripcion",JSON.stringify(renovarSuscripcion));

     firebase.database().ref("Tiendas/"+idTienda+"/suscripcion").set(renovarSuscripcion,function(error) {
       if (error)
         console.log("Error al renovar suscripción en Firebase.");
       else
          console.log("Se renovo la suscripción en Firebase.");
      });

      firebase.database().ref("suscripciones/campanias/"+infoService.suscripcion.campania+"/tiendas/"+idTienda).set(true,function(error) {
        if (error)
          console.log("Error al renovar suscripción en Firebase.");
        else
           console.log("Se renovo la suscripción en Firebase.");
       });
      $('#modalSuccessTransaction').modal('show');

   };

   $scope.closeModalTarjeta = function(){
     $scope.datosTarjeta = {
       'digitosTarjeta':'',
       'Expire':'',
       'cvv':''
     };
     $('#modal-SuscripcionTC').modal('hide');
     $('#modalPagoConTarjeta').modal('hide');
   };

   $scope.closeSuccessModal = function(){
     $('#modalSuccessTransaction').modal('hide');
     $location.path("/home");
   };

   $scope.pagoConME = function(){
     $("#modal-SuscripcionMonedero").modal("hide");
     //console.log("Renovacion automatica? " + $scope.renovacionAut);
     var objectService =
     {
        total:$scope.planSelected.costo,
        subTotal:$scope.planSelected.costo,
        comision: "0.0",
        suscripcion: {
          campania: infoService.suscripcion.campania,
          plan:$scope.planSelected.index,
          costo:$scope.planSelected.costo,
          meses:$scope.planSelected.meses,
          tiposSuscripcion:"basica/media/completa",
          finSuscripcion:$scope.fechaFin,
          renovacionAutomatica:$scope.renovacionAut
        }
     };
     $scope.paymentSubscriptionME(objectService,$scope.renovarSuscripcion);
   };

   $scope.showAutorenovacion = function(){
     if($scope.planSelected !== null
       && $scope.planSelected.meses !== null
       && $scope.planSelected.meses === 1
       && $scope.metodoPago !== null
       && $scope.metodoPago === "me"){
       return true;
     } else {
       return false;
     }
   };

   $scope.checkRenovacion = function(){

     $scope.renovacionAut = false;

     if(document.getElementById("renovacionCheck").checked){
       $scope.renovacionAut = document.getElementById("renovacionCheck").checked;
     }

     if(document.getElementById("renovacionCheckTPV").checked){
       $scope.renovacionAut = document.getElementById("renovacionCheckTPV").checked;
     }
   };

   $scope.pagoConTarjeta = function(){
       var objectService=
       {
          TransType:"Auth/Reverso",
          Number:$scope.datosTarjeta.digitosTarjeta,
          Expires: String($scope.datosTarjeta.Expire).charAt(0)+String($scope.datosTarjeta.Expire).charAt(1)+"/"+String($scope.datosTarjeta.Expire).charAt(2)+String($scope.datosTarjeta.Expire).charAt(3),
          subTotal: $scope.planSelected.costo,
          Comision: $scope.comisionRecarga,
          Total: $scope.planSelected.costo+$scope.comisionRecarga,
          idTransSwitchToCancel: generateIdTransaction(infoService.idUsuarioOrigen),
          CVV : $scope.datosTarjeta.cvv,
          suscripcion: {
            campania: infoService.suscripcion.campania,
            plan:$scope.planSelected.index,
            costo:$scope.planSelected.costo,
            meses:$scope.planSelected.meses,
            tiposSuscripcion:"basica/media/completa",
            finSuscripcion:$scope.fechaFin,
            renovacionAutomatica:$scope.renovacionAut
          }
       };
       $scope.closeModalTarjeta();
       $scope.paymentSubscriptionTC(objectService,$scope.renovarSuscripcion);
   };

   angular.element(document).ready(function() {
     $scope.getCampania();
   });
}]);
