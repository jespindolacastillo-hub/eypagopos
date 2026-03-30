app.filter("numberPhoneShort", function(){
    return function(texto,number) {
      if(texto){
        number = parseInt(number);
        texto = String(texto).substr(number);
			  return texto;
      }
    }
});
app.controller('bolsa_fabricante_controller',["$scope", "$location", "$rootScope","$s3Service","s3ImagePath","$recursosVM","$timeout","$Validate","$printService",function($scope, $location, $rootScope,$s3Service,s3ImagePath,$recursosVM,$timeout,$Validate,$printService){

var hrefBack=$rootScope.direccion=="/retos"?"#"+$rootScope.direccion:"#/home";

$rootScope.direccion = "/bolsa_fabricante";
$scope.fabricanteArray =[];
$scope.monedero.numeroSAP="";
$scope.monedero.idFabricante="1";
$scope.checkAvisoModelo = false;
//$scope.cuentaOxxo = "4189 2810 4382 0787";
$scope.cuentaOxxo = {
'cuenta':'',
'nombre': ''
};
$scope.idTienda = infoService.idTienda;
  if (!$scope.$$phase) $scope.$apply();


  if(!$rootScope.isTPV){
    $rootScope.showVideoTutorial("bolsa");
  }

  $scope.actualizar_saldo = function()
  {
    navigator.vibrate(50);
    $('#modalLoading').modal('show');
    $( ".download_text" ).html( "Actualizando informacion" );
    var reloadSaldos = function(BE, CO){
      $rootScope.saldoBE = BE;
      $rootScope.saldoCO = CO;
      $scope.bndObteniendoSaldo = false;
      $('#modalLoading').modal('hide');

      $scope.getFabricantes();
    }

    $scope.getSaldosService(reloadSaldos,$scope.getFabricantes);
  }

  $scope.getDatosOXXO = function(){

    if($rootScope.networkStatusConnection){
      firebase.database().ref("configuraciones/EyPagoPos/monederoElectronico/secciones/oxxo/datosCuenta").once('value', function(snap){
        if (snap.exists()){
          $scope.cuentaOxxo = snap.val();
          localStorage.setItem("cuentaOxxo",JSON.stringify(snap.val()));
          if (!$scope.$$phase) $scope.$apply();
        }
      });
    } else{
       $scope.cuentaOxxo = JSON.parse(localStorage.getItem("cuentaOxxo"));
       if (!$scope.$$phase) $scope.$apply();
    }
  };

$scope.getFabricantes = function(){
  $scope.fabricanteArray =[];

  var objBVM = {};
  objBVM.saldo = parseFloat(infoService.saldoBE).toFixed(2);
  objBVM.logoFab = "img/general/monedero/saldo_be_vm.svg"; //icono
  objBVM.tBolsa = 1;
  objBVM.borderColor = "#FF751A";
  objBVM.fabId = 1000;
  $scope.fabricanteArray.push(objBVM);

  var objCom = {};
  objCom.saldo =  parseFloat(infoService.saldoCO).toFixed(2);
  objCom.logoFab = "img/"+$rootScope.proyect+"/sales/ta/icon_saldo_elec.svg";
  objCom.tBolsa = 2;
  objCom.borderColor = "#01405D";
  objCom.fabId = 1000;

  $scope.fabricanteArray.push(objCom);

  if(infoService.saldoBAT != null){
      var objBat = {};

      objBat.saldo = parseFloat(infoService.saldoBAT);
      objBat.logoFab = "img/general/monedero/saldo_bat_vm.png";
      objBat.tBolsa = 3;
      objBat.borderColor = "#2e7d32";
      objBat.fabId = 1000;

      $scope.fabricanteArray.push(objBat);
      addTagUrbanAirShip("VM-BAT");
      //Agregar proceso para Modelo
  }

  if(infoService.saldoModelo != null){
      var objModelo = {};

      objModelo.saldo = parseFloat(infoService.saldoModelo);
      objModelo.logoFab = "img/monedero/saldo_modelo.svg";
      objModelo.tBolsa = 4;
      objModelo.borderColor = "#63092F";
      objModelo.fabId = 1000;

      $scope.fabricanteArray.push(objModelo);
      addTagUrbanAirShip("VM-MODELO");
  }


  if(infoService.saldoRed != null){
      var objModelo = {};

      objModelo.saldo = parseFloat(infoService.saldoRed);
      objModelo.logoFab = "img/general/monedero/red.svg";
      objModelo.tBolsa = 5;
      objModelo.borderColor = "#63092F";
      objModelo.fabId = 1000;

      $scope.fabricanteArray.push(objModelo);
  }

  if (!$scope.$$phase) $scope.$apply();
}


  $scope.generate_barcode = function(){
    $("#bcTarget").html("");
    var successGB= function(referencia){
      referencia = referencia.substring(0, referencia.length-1);
      $("#bcTarget").barcode(referencia,"code128",{barWidth:1, barHeight:50, moduleSize:5,fontSize:12});
      $scope.bardCodeReference = $("#bcTarget").html();
      $scope.refPaynet = referencia;
      if (!$scope.$$phase) $scope.$apply();
    }
    var errorGB = function(error){

        $scope.messageShow("<strong>¡Ups! </strong>" + error);

    }


  // alert("hola"+infoService.idTienda)
   payNetVM.getPayNetKey(issuerpaynet,infoService.idTienda,successGB,errorGB)


  };

$scope.detalleBolsa = function(saldo,tBolsa){
    if (tBolsa == 3) {
      /*$('#cantSaldoModal').html("$"+saldo);
      $('#modal-detalle-bolsa').modal('show');*/
      $('#cantSaldoModalBAT').html("$"+(isNaN(saldo)?saldo : parseFloat(saldo)));
      $('#modal-detalle-bolsa-bat').modal('show');
    }else if(tBolsa == 4){
      $('#cantSaldoModalModelo').html("$"+(isNaN(saldo)?saldo : parseFloat(saldo)));
      $('#modal-detalle-bolsa-modelo').modal('show');
    }else if (tBolsa == 1) {
      $('#cantSaldoModalVM').html("$"+saldo);
      $('#modal-detalle-bolsa-vm').modal('show');
    }else if(tBolsa == 2){
      $('#cantSaldoModalCM').html("$"+saldo);
      $('#modal-detalle-bolsa-cm').modal('show');
    }else if(tBolsa == 5){
      $('#cantSaldoModalRed').html("$"+saldo);
      $('#modal-detalle-bolsa-red').modal('show');
    }
}


 $scope.solicitarDescargaApp=function(){

    var telefono=$("input#telefonoDescargaApp").val();

    //TODO validar numero

    var d=new Date();

    var anio=d.getFullYear();
    var mes=d.getMonth()+1;
    mes=mes>9?mes:"0"+mes;
    var dia=d.getDate();
    dia=dia>9?dia:"0"+dia;
    var hora=d.getHours();
    hora=hora>9?hora:"0"+hora;
    var minutos=d.getMinutes();
    minutos=minutos>9?minutos:"0"+minutos;
    var segundos=d.getSeconds();
    segundos=segundos>9?segundos:"0"+segundos;

    obj={
      "claveFormato" : "9",
      "fechaEnvio" : anio+"-"+mes+"-"+dia+" "+hora+":"+minutos+":"+segundos,
      "idTienda" : "",
      "info" : "{}",
      "modulo" : "Retos",
      "movilId" : "",
      "referencia" : telefono,
      "status" : 1,
      "tipoEnvio" : 2
    }

    var nodo= {};
    var newPostKey = firebase.database().ref().child('/envioMensajeria/').push().key;
    nodo["/envioMensajeria/"+newPostKey] = obj;
    firebase.database().ref().update(nodo);

    $("#modal-descargarApp").modal("hide");

  }


 $scope.modalUsarPuntos = function(puntos, idFb){
  if($rootScope.isTPV){
    $("#modal-descargarApp").modal("show");
    return;
  }

  if(puntos==0){
    toast("Monto mayor al permitido",2000);
    return;
  }


  cleanModalsReto();

    $('#modal-usarPuntos').modal('show');
    $('#montoCanje').val(puntos);
    $('#montoCanje').data("puntos",puntos);
    $('#montoCanje').data("fabId",idFb);
}

$rootScope.backHeader=function(){
  window.location = "#bolsa_fabricante";
}

$scope.openRecargas = function(){
  if (!$scope.$$phase) $scope.$apply();
  $location.path('/bolsa_recargas');
};

$scope.openTransferencia = function(){
    if (!$scope.$$phase) $scope.$apply();
    $location.path('/transaccionesRedes');
};

$scope.recargaTarjeta = function(){

   $location.path('/recarga_tarjetas');
   if (!$scope.$$phase) $scope.$apply();

};

$scope.goMovimientos = function(id,tBolsa){
  let viewRedirect = "/mi-negocio-movimientos-bolsa";
  if(tBolsa==1){
    $rootScope.tipoConsultaBolsa=3;
  }else if(tBolsa==2){
    $rootScope.tipoConsultaBolsa=4;
  }else if(tBolsa==5){
    $rootScope.tipoConsultaBolsa=5;
    viewRedirect = "/bolsa_movimientosRed";
  }else{
    $rootScope.tipoConsultaBolsa=1;
  }


   $rootScope.idFabricanteBolsa=id;
  $location.path(viewRedirect);
  navigator.vibrate(50);
}

$scope.getCardMonedero = function()
{
  if($rootScope.networkStatusConnection){
    $scope.viewTarjetasMonedero = true;
    $scope.permisoMonedero = (infoService.usuarioCajero)?false:true;
    firebase.database().ref("limitesRecargaBolsa/limiteTerjetas").once("value", function(snapshot) {
      if(snapshot.exists() && snapshot.val() != "")
      {
        $scope.maximoTarjetas = snapshot.val();
        var refTarjetas = firebase.database().ref("Tiendas/"+idTienda+"/tarjetas");
        refTarjetas.orderByChild("status").endAt(5).once("value",function(snapshot){
         if(snapshot.exists() && snapshot.val() != "")
         {
           $rootScope.tarjetasMonedero = snapshot.val();
           $scope.listTarjetas = [];
           $scope.disabledRecargaTarjeta = true;
           $.each($rootScope.tarjetasMonedero,function(index,value){
             if(value.status != 6)
             {
               let itemTarjeta = value;
               itemTarjeta.numTarjeta = "************"+index.substr(-4);
               $scope.listTarjetas.push(itemTarjeta);
               if(value.status != 2)
                $scope.disabledRecargaTarjeta = false;
             }
           });
           if($scope.listTarjetas.length < $scope.maximoTarjetas)
           {
             $scope.viewAddCard = true;
           }
           else {
             $scope.viewAddCard = false;
           }

           if (!$scope.$$phase) $scope.$apply();
         }
         else {
           $scope.listTarjetas = [];
           $scope.disabledRecargaTarjeta = true;
           $scope.viewAddCard = true;
         }
       });
     }
    });
  }
  else{
    $scope.viewTarjetasMonedero = false;
  }
}
      document.addEventListener("deviceready", bolsaReady, false);

      function bolsaReady(){

         if ((infoService.alias.indexOf('WPOS-3') !== -1) || (infoService.alias.indexOf('msm8916_32') !== -1)) {
          var desactivaBtnBanorte =  document.getElementById('refBanorte');
          if(desactivaBtnBanorte)
            desactivaBtnBanorte.style.display = 'block';
        }else{
          var desactivaBtnBanorte =  document.getElementById('refBanorte');
          if(desactivaBtnBanorte)
            desactivaBtnBanorte.style.display = 'none';
        }

      $("#tab-bolsa").height((window.innerHeight*.80)-$("#div-tabBolsa").height()-25);
      $("#tab-recargas").height((window.innerHeight*.75)-$("#div-tabBolsa").height());

      $('#refBanorte').click(function(){
        var objRefeferencia = {};
        objRefeferencia.numRef = infoService.idTienda//infoService.idUsuarioOrigen;
        PluginsVM.imprimirReferenciaBanco(function(data){console.log(data)},function(data){console.log(data)},["Banorte",objRefeferencia]);


      });

      $scope.generate_barcode();


      var a = document.getElementById('back-Bar');
        a.href = hrefBack;
        if (!$scope.$$phase) $scope.$apply();
        $('#modalLoading').modal('show');
        $( ".download_text" ).html( "Actualizando informacion" );
        var reloadSaldos = function(BE, CO){
         $rootScope.saldoBE = BE;
         $rootScope.saldoCO = CO;
         $scope.bndObteniendoSaldo = false;
         $('#modalLoading').modal('hide');
                      $scope.getFabricantes();
        }
      $scope.getSaldosService(reloadSaldos,$scope.getFabricantes);

      if($location.path() == "/bolsa_recargas")
      {
        $scope.getCardMonedero();
      }

      $scope.getDatosOXXO();
      $scope.loadConfigurationME();
    }


    $scope.getFotoIne = function(){
      console.log("enyttra a pliugin");
      if(angular.element(document.getElementById("trigger")).scope().isTPV){
        $("#modal-descargarApp").modal("show");
        return;
      }
      cordova.plugins.diagnostic.requestCameraAuthorization(function(status) {

         var options = {
              quality: 50,
              destinationType: Camera.DestinationType.FILE_URI,
              sourceType: Camera.PictureSourceType.CAMERA,
              mediaType: Camera.MediaType.CAMERA,
              encodingType: Camera.EncodingType.JPEG,
              saveToPhotoAlbum: false,
              targetWidth: 1024,
              targetHeight: 768,
              correctOrientation: true

          };
        try{
      navigator.camera.getPicture(onSuccess, onFail, options);

      function onSuccess(imageData) {
          plugins.crop(function success (data) {
            window.resolveLocalFileSystemURL(data,function(fileEntry){
              fileEntry.file(function(file){
                var F=new FileReader();
                F.onload=function(f){
                  console.log("data",_base64ToArrayBuffer(f.target.result));
                  $("#modalLoadingS3").modal('show');
                  $scope.processImageAndSave([f.target.result],null,function(url){
                      console.log("url success",url);
                      $("#modalLoadingS3").modal('hide');
                      $scope.showIDCard(url);
                  },function(){
                    $("#modalLoadingS3").modal('hide');
                      $scope.messageShow('error ');
                  });
                };
                F.readAsDataURL(file);
              });
            });

          },
          function fail () {

          }, imageData, {quality:100,keepingAspectRatio:false,correctOrientation: true});

      }

      function onFail(message) {
        $scope.errorShow("Lo sentimos, la cámara de Android ha encontrado un problema. Intente dar permisos en Ajustes > Aplicaciones > AppD00 > Permisos.");
      }
        }catch(err){
          console.log("·errr",err);
        }


      },function(err){
        $scope.errorShow("Lo sentimos, la cámara de Android ha encontrado un problema. Intente dar permisos en Ajustes > Aplicaciones > AppD00 > Permisos.")
      });



    }

  $scope.modal_Bancomer = function() {
    $rootScope.blockBackkeyDown = true;
    $rootScope.blockBackkeyDownAccion = 11;
    $('#Help_Bancomer').modal('show').on('hidden.bs.modal', function () {
        $rootScope.blockBackkeyDown = false;
    });
  }

  $scope.modal_Oxxo = function() {
    $rootScope.blockBackkeyDown = true;
    $rootScope.blockBackkeyDownAccion = 11;
    $('#Help_Oxxo').modal('show').on('hidden.bs.modal', function () {
        $rootScope.blockBackkeyDown = false;
    });
  }

  $scope.modal_Banorte = function() {
    $rootScope.blockBackkeyDown = true;
    $rootScope.blockBackkeyDownAccion = 11;
    $('#Help_Banorte').modal('show').on('hidden.bs.modal', function () {
        $rootScope.blockBackkeyDown = false;
    });
  }

  $scope.modal_BBVA = function() {
    $rootScope.blockBackkeyDown = true;
    $rootScope.blockBackkeyDownAccion = 11;
    $('#Help_BBVA').modal('show').on('hidden.bs.modal', function () {
        $rootScope.blockBackkeyDown = false;
    });
  }

  $scope.modal_barreCode = function() {
    // $('#code_barre').modal('show');
    $rootScope.blockBackkeyDown = true;
    $rootScope.blockBackkeyDownAccion = 12;

    $('#code_barre').modal('show').on('show.bs.modal', function () {
        $rootScope.blockBackkeyDown = false;
        if ((infoService.alias.indexOf('WPOS-3') !== -1) || (infoService.alias.indexOf('msm8916_32') !== -1)) {
          var desactivaBtnPyanet =  document.getElementById('imprimirPaynet');
          desactivaBtnPyanet.style.display = 'block';
        }else{
          try{
            var desactivaBtnPyanet =  document.getElementById('imprimirPaynet');
            desactivaBtnPyanet.style.display = 'none';
          }catch(e){}
        }

    });
  };




  $scope.reference_deposito=function(imprimir){
    $scope.registroResp ="Espera...";
  	// if (!$scope.$$phase) $scope.$apply();
    //fonction error
  	var failFunction = function(msg){
  		if(msg)
  			$scope.messageShow(msg);
  	};

  	if(infoService.error){
  		failFunction(infoService.descripcionError);
  	}else{

          var  TransactionReferencia= {
  				"userMovil" : infoService.idTienda,
  		 		"idDisp" :infoService.macAddress,
  		 		"idUsuarioOrigen" :parseInt(infoService.idUsuarioOrigen),
  		 		"cont": "",
  		 		"type": "RBC",
  			 	"cifrado": true
  			};
  	    //function success del servicio
          var fSuccess=function(TransactionEncripter){

  			var requestReferencia = {"request":
  										{
  									 		"transaccion" : TransactionEncripter,
  									 		"@xmlns": "http://xml.netbeans.org/schema/entradaReferenciaBancomerSchema"
  										}
  									};
  			var sucesstransactionReferencia=function(respService){
  	                var objService = respService;//JSON.parse(x2js.xml_str2json(respService).response);
  					if(objService.response.error && objService.response.error != "false"){
  							failFunction("¡Error "+objService.response.idError+"! "+objService.response.msg);
  					}
  					else{
  						var fSuccessD=function(respMsgDese){
  							var regiResp = JSON.parse(respMsgDese);
  							$scope.registroResp =regiResp.referencia;
  							var objRefeferencia = {};
  							objRefeferencia.numRef = regiResp.referencia;
  							if(imprimir){
  								PluginsVM.imprimirReferenciaBanco(function(data){console.log(data)},function(data){console.log(data)},["Bancomer",objRefeferencia]);
  								$('#Help_Bancomer').modal('hide');
  							}
  							if (!$scope.$$phase) $scope.$apply();
  						}//fin fSuccessD
  						desencriptarThread(objService.response.msg,fSuccessD, failFunction, null, "",keytransaction);
  					}//fin else
  				}//fin sucesstransaRefere...

  				// var testService = '{"response":		{		 "error": false, "idError" : "","msg" : "D7B50EC8BF3B258782AD670AEC23A25E352B084914DA6A1DB9C55AA8CC9BB80CFADC43D27492A35257413ACE2F793FD54E9265BA6B3FA8EB0F2B07C2185D8BFBE313CF784988252FF821AE3ACD8CC5F453B245709FE4361C144172C8F7682E7A"}	}';
  				// sucesstransactionReferencia(testService);
  				servicioGeneralEntryPoint(urlRferenciaBancomer,JSON.stringify(requestReferencia),sucesstransactionReferencia,failFunction);
  			}//fin fSuccess
       	encriptarThread(JSON.stringify(TransactionReferencia),fSuccess, failFunction, null, "", keytransaction);
  	}
  };


  $scope.fotoFactura = function(){
    var options = {
          quality: 75,
          destinationType: Camera.DestinationType.DATA_URL,
          sourceType: Camera.PictureSourceType.CAMERA,
          mediaType: Camera.MediaType.CAMERA,
          encodingType: Camera.EncodingType.JPEG,
          // targetWidth: 1080,
          // targetHeight: 1920,
          saveToPhotoAlbum: false,
          correctOrientation: true
      };
    try{
      cordova.plugins.diagnostic.requestCameraAuthorization(function(status) {
      navigator.camera.getPicture(function(data){
        console.log("success",data);
        $('#imgFactura').attr("src","data:image/jpeg;base64," +data);

        if (device.platform == "Android" || device.platform == "android") {
          url2Base64('#imgFactura',data);
        }
      },
       function(err){
         console.log("err",err);
       },options);
     },function(err){
       $scope.errorShow("Lo sentimos, la cámara de Android ha encontrado un problema. Intente dar permisos en Ajustes > Aplicaciones > AppD00 > Permisos.")
     });
    }catch(ex){
      console.log("error fotho",ex);
    }
  }


  $scope.enviarPuntos=function(){
    var monto = parseInt($('#montoCanje').val());
    var idVendedor = $('#idVendedorCanje').val();
    var noFactura = $('#noFacturaCanje').val();
    var totalFactura = $('#totalFacturaCanje').val();
    //var montoMaximo = parseInt($('#montoCanje').data("puntos"));
    var fabId = parseInt($('#montoCanje').data("fabId"));
    var src = $("#imgFactura").prop("src");
    //
    firebase.database().ref("Tiendas/"+idTienda+"/bolsaFabricante/"+fabId+"/saldo").once("value", function(snapshot) {
     montoMaximo=snapshot.val();

      if (monto > montoMaximo) {
        //alert de monto mayor al permitido
        toast("Monto mayor al permitido",2000);
        return;
      }

       if (monto == "" || idVendedor == "" || noFactura == "" || totalFactura== "" || src == "" || parseInt(totalFactura) < 0) {
          //alert campos vacios
          toast("Campos Invalidos",2000);
          return;
       }else{
        $('#modal-usarPuntos').modal('hide');

          s3UploadImagenReto(data2,function(data){
           //enviar informacion
           var objectDescuento = {};
           objectDescuento.fabId = fabId;
           objectDescuento.numVendedor = idVendedor;
           objectDescuento.numFactura = noFactura;
           objectDescuento.totalFactura = totalFactura;
           objectDescuento.fecha = getTimeStamp()
           objectDescuento.monto = monto;
           objectDescuento.movilId = infoService.idUsuarioOrigen
           objectDescuento.saldoAnterior = montoMaximo;
           objectDescuento.tiendaId = idTienda;
           objectDescuento.imagen = data;
           objectDescuento.tipo = 2;

           var montoActual = parseInt(montoMaximo) - parseInt(monto);
           var insertNewMovimiento = {};
           var newPostKey = firebase.database().ref().child('moviminetosBolsa').push().key;
           insertNewMovimiento["/moviminetosBolsa/"+newPostKey] = objectDescuento;
           firebase.database().ref().update(insertNewMovimiento);

           var updateSaldo = firebase.database().ref("Tiendas/"+idTienda+"/bolsaFabricante/"+fabId+"/saldo");
           updateSaldo.transaction(function(currentRank) {
             return montoActual;
           });

         },function(err){
           toast("Algo salio mal con la imagen ",2000);
         });
       }
    //TODO la foto al s3 y obtener su url
    });
  };

  /**
  * Funcion para imprimir las referencias en TPV.
  * @since 14/06/2017
  *
  */
  $scope.imprimirReferenciaTPV = function(){
      $printService.imprimirReferenciaBancomerTPV($scope.objRefeferencia);
  };

  /**
  * Formar arreglo con referencia Banorte para imprimir
  *
  */
  $scope.referenciaBanorte = function()
  {
    //validar el scope para referencia banorte que genera codigo de barras.
    if(infoService.idTienda){
      $scope.objRefeferencia = {};
      $scope.objRefeferencia.urlLogo = "www/img/banorte.png";
      $scope.objRefeferencia.banco = "Banorte";
      $scope.objRefeferencia.sucursal = "Banorte";
      $scope.objRefeferencia.descripcion = "\nCUENTA: "+$rootScope.accountBanorte+" \n\nA NOMBRE DE: "+$rootScope.accountBanorteName+" \n\nNUM REFERENCIA: "+infoService.idTienda;
      $scope.objRefeferencia.formaPago = "REALIZA TU DEPOSITO EN: \nEFECTIVO";
      $scope.objRefeferencia.altaPago = "REPORTA TU DEPOSITO COMO NORMALMENTE LO HACES EN TU TERMINAL";
      $scope.imprimirReferenciaTPV();
    } else {
       $scope.messageShow("<strong>¡Ups! </strong> Ocurrio un problema al generar la referencia." );
    }
  };

  $scope.referenciaBBVA = function()
  {
    //validar el scope para referencia banorte que genera codigo de barras.
    if(infoService.idTienda){
      $scope.objRefeferencia = {};
      $scope.objRefeferencia.urlLogo = "www/img/bancomer.png";
      $scope.objRefeferencia.banco = "BBVA Bancomer";
      $scope.objRefeferencia.sucursal = "BBVA Bancomer";
      $scope.objRefeferencia.descripcion = "\nCUENTA: "+ $rootScope.accountBBVA +" \n\nA NOMBRE DE: "+$rootScope.accountBBVAName+" \n\nNUM REFERENCIA: "+infoService.idTienda;
      $scope.objRefeferencia.formaPago = "REALIZA TU DEPOSITO EN: \nEFECTIVO";
      $scope.objRefeferencia.altaPago = "REPORTA TU DEPOSITO COMO NORMALMENTE LO HACES EN TU TERMINAL";
      $scope.imprimirReferenciaTPV();
    } else {
       $scope.messageShow("<strong>¡Ups! </strong> Ocurrio un problema al generar la referencia." );
    }
  };


  $scope.referenciaOxxo = function()
  {
    //validar el scope para referencia banorte que genera codigo de barras.
      $scope.objRefeferencia = {};
      $scope.objRefeferencia.urlLogo = "www/img/oxxo.png";
      $scope.objRefeferencia.banco = "OXXO";
      $scope.objRefeferencia.sucursal = "OXXO";
      $scope.objRefeferencia.descripcion = "\nDEPOSITO BANORTE AL NUMERO DE TARJETA: \n"+$scope.cuentaOxxo;
      $scope.objRefeferencia.formaPago = "INDICA EL MONTO DE RECARGA Y VERIFICA QUE EL TICKET CONTENGA EL MONTO CORRECTO Y NUMERO DE AUTORIZACION";
      $scope.objRefeferencia.altaPago = "REPORTA TU DEPOSITO COMO NORMALMENTE LO HACES EN TU TERMINAL";
      $scope.imprimirReferenciaTPV();
  };
  /**
  * formar objeto con referencia paynet para imprimir.
  *
  */
  $scope.referenciaPaynet = function()
  {
    //Validar el scope para referencia paynet que genera codigo de barras.
    if( $scope.refPaynet ){
      $scope.objRefeferencia = {};
      $scope.objRefeferencia.urlLogo = "www/img/paynet.png";
      $scope.objRefeferencia.banco = "Paynet";
      $scope.objRefeferencia.sucursal = "Print_Image_Assets:www/img/mosaico_marcas_tpv.png";
      $scope.objRefeferencia.descripcion = "Tipo de pago: PAYNET OPENPAY";
      $scope.objRefeferencia.formaPago = "MUESTRA ESTE CODIGO PARA QUE SEA IDENTIFICADA TU REFERENCIA:";
      $scope.objRefeferencia.codeBar = "Bar_Code:"+$scope.refPaynet;
      $scope.objRefeferencia.referenceCode = $scope.refPaynet;
      $scope.objRefeferencia.altaPago = "REALIZA EL PAGO EN EFECTIVO";
      $scope.imprimirReferenciaTPV();
    } else {
       $scope.messageShow("<strong>¡Ups! </strong> Ocurrio un problema al generar la referencia." );
    }
  };

  /**
  * formar objeto con referencia bancomer para imprimir.
  *
  */
  $scope.referenciaBancomer = function()
  {
    //Validar el scope para referencia bancomer que genera codigo de barras.
    if( $scope.registroResp ){
      $scope.objRefeferencia = {};
      $scope.objRefeferencia.urlLogo = "www/img/bancomer.png";
      $scope.objRefeferencia.banco = "Bancomer";
      $scope.objRefeferencia.sucursal = "Bancomer";
      $scope.objRefeferencia.descripcion = "CIE: 1260812 \n\nA NOMBRE DE: VM Ventures, SAPI de CV \n\nNUM REFERENCIA: "+$scope.registroResp;
      $scope.objRefeferencia.formaPago = "Realiza tu deposito en efectivo";
      $scope.objRefeferencia.altaPago = "Se descontara la comision bancaria de $9.16 IVA includo de tu bolsa electronica, No necesitas reportar el deposito en la terminal";
      $scope.imprimirReferenciaTPV();
    } else {
       $scope.messageShow("<strong>¡Ups! </strong> Ocurrio un problema al generar la referencia." );
    }
  };

  $scope.goToReporteDeposito = function(){
    $location.path('/reporte-deposito');
    if (!$scope.$$phase) $scope.$apply();
  };

  $scope.goToReporteDepositoOxxo = function(){
    $location.path('/reporte-deposito-oxxo');
    if (!$scope.$$phase) $scope.$apply();
  };

  /**
    * Funcion para abrir los links desde modales de monederos
    *
    * @since 13-04-2018
    * @author oreyes@virtualmarket.mx
    *
   **/
  $scope.openLink = function(campania){
      window.open(campania, '_system');
  };

  $scope.openAvisoModelo= function(){
     window.open("https://ssl2.vmtechmex.net:8082/privacidad.html", '_system');
  };

  $scope.closeModalAvisoModelo= function(){
     $('#modal-aviso-modelo').modal('hide');
     $scope.checkAvisoModelo = false;
  };

      $scope.agregarFabricantes = function(){

  			if(String($scope.monedero.numeroSAP).length > 0){

           if($scope.monedero.idFabricante == 2 && !$scope.checkAvisoModelo){
  						$('#modal-aviso-modelo').modal('show');
  				 } else{
  						 $('#modalLoading').modal('show');

  					   var failFunction = function(msg){
  					      $('#modalLoading').modal('hide');
  						    $scope.messageShow(msg);
  					   };

  				     var paramsFabricante = {};
  				     if($scope.monedero.idFabricante == 1){
  					      paramsFabricante.idCadena    = 2;
  					      paramsFabricante.idParametro = 2;
  				     } else if($scope.monedero.idFabricante == 2){
                 $scope.closeModalAvisoModelo();
  					      paramsFabricante.idCadena    = 4;
  					      paramsFabricante.idParametro = 4;
  				     }

  			       var functionSuccess= function(paramEncripter){

  							  $scope.param = paramEncripter;

  								var cont = {
  								 "idTienda": idTienda,
  								 "idCadena": paramsFabricante.idCadena,
  								 "idParametro": paramsFabricante.idParametro,
  								 "noSap":String($scope.monedero.numeroSAP)
  							  };

  			          var fSuccess = function(contEncripter){

  				             var successTransaction = function(objService){

  				                 if(objService.response.error && objService.response.error != "false"){
  				                     failFunction("¡Error "+objService.response.idError+"! "+objService.response.msg);
  					               } else {
                              $scope.actualizar_saldo();
  					                  $scope.closeModalAgregarMonedero();
  														// $scope.failFunction(objService.response.msg);
  				                 }
  				             }

  				             var request = {
  											               "request": {
  				                                           "param" : $scope.param,
  				                                           "cont" : contEncripter
  				                                         }
  			               };

  			               servicioPOSTGeneral("afiliacionSap", JSON.stringify(request), successTransaction, failFunction);
  			         };

  			          encriptarThread(JSON.stringify(cont),fSuccess,failFunction,null,null,infoService.key);
  			       };

  			       var param = {
  					           "IdUsuario" : parseInt(infoService.idUsuarioOrigen),
  					           "IdDisp" : infoService.macAddress,
  			               "IdOperacion" : "8",
  			               "Cifrado": true,
  					           "idApp" : infoService.idAppMovil,
  					           "AppVersion" : infoService.versionApp
  			      };

  			      encriptarThread(JSON.stringify(param),functionSuccess, failFunction);
  		   }

  			}else{
  				$scope.messageShow("Por favor introduce un número SAP.");
  			}

  	  };

      /*
      * Función para escanear una tarjeta
      * By Alex
      */
      $scope.scanCard = function(){
  			var functionError = function(resp)
  			{
  				$scope.messageShow("<strong>¡Error!</strong> No fue posible escanear la tarjeta");
  			};
  			CardIO.scan({
            "scanExpiry": true,
            "requireExpiry":true,
            "hideCardIOLogo": true,
            "suppressManual":true,
            "suppressConfirmation": false,
            "keepApplicationTheme": true
          } ,
          function(resp)
  				{
            $("#modalLoadingS3").modal('show');
            var fsuccess = function(urlImage, objParam){
              objParam.cardImage = urlImage//s3ImagePath.imagePath+"/tarjetas/"+idTienda+"_"+nameFile+".txt";
              $("#modalLoadingS3").modal('hide');
              $scope.showCard(objParam);
            }
            var fError = function(err)
      			{
      				$scope.messageShow("<strong>¡Error!</strong> No fue posible guardar la información.");
              $("#modalLoadingS3").modal('hide');
      				console.log(err);
      			}
  					$scope.processImageAndSave([resp.cardImage,resp.cardNumber],resp,fsuccess,fError);
  				},
          functionError
        );
  	}
    /*
    * Función para encriptar un texto y enviarlo a S3
    * by Alex
    * arrayByEncripter = array para encriptar datos, objParams = un objeto que quieras pasar al callback
    */
    $scope.processImageAndSave = function(arrayByEncripter,objParams,callbackSuccess, callbackError){
      var functionSuccess = function(imgEncripted){
        var date = new Date();
          var textFile = imgEncripted[0];
          var nameFile = (imgEncripted[1])? imgEncripted[1] : "INE_"+ date.getTime();
          var blob = new Blob([textFile], { type: 'plain/text',
                                                                endings: 'native' });
          blob.lastModifiedDate = new Date();
          blob.name = idTienda+"_"+nameFile+".txt";
          // var reader = new FileReader();
          // reader.onload = function(event){
          //   console.log(' => ' + JSON.stringify(reader.result));
          // };
          // reader.readAsText(blob);

          if ($rootScope.networkStatusConnection) {
            $s3Service.upload(blob,'tarjetas',function(pathS3){
              callbackSuccess(s3ImagePath.imagePath+"/tarjetas/"+idTienda+"_"+nameFile+".txt", objParams);

            },function(err){callbackError();console.log("Error al subir a S3",err)},2,idTienda+"_"+nameFile+".txt");
          }else{
            callbackError();
          }

      }

      // temp = resp; console.log(resp.cardImage);
      encriptarThread(arrayByEncripter,functionSuccess, callbackError);
    }
    $scope.openAddCard = function()
    {
      if(!$rootScope.isTPV)
      {
        firebase.database().ref("perfiles/"+idTienda+"/general/celular").once("value", function(snapshot) {
          if(snapshot.exists() && snapshot.val() != "")
          {
            $scope.celularToken = snapshot.val();
            $("#modalScanCard").modal("show");
          }
          else {
            $scope.activeServiceToken();
          }
        });
      }
      else {
        $("#modal-descargarAppMonedero").modal("show")
      }
    }

    $scope.solicitarDescargaApp = function()
  	{
  		$recursosVM.modalDescargaApp($("#numDescargaApp").val(),function(){
  			$("#modal-descargarAppMonedero").modal("hide");
  		});
  	}

    $scope.goToMiNegocio = function()
    {
        $location.path("/mi-negocio-movimientos-bolsa");
    }

    $scope.showCard = function(response)
    {
        $("#modalScanCard").modal("hide");
        $("#modalErrorScanCard").modal("hide");
        $("#modalConfirmCard").modal("show");
        $scope.newCard = {};
        $scope.newCard = response;

        if($scope.newCard.expiryMonth<10){
            $scope.newCard.expiryMonth = "0" + $scope.newCard.expiryMonth;
        }

        if (!$scope.$$phase) $scope.$apply();
    }

    $scope.openAddIDCard = function()
    {
        $("#modalConfirmCard").modal("hide");
        $("#modalScanIDCard").modal("show");
    }

    $scope.showIDCard = function(response)
    {
        $("#modalScanIDCard").modal("hide");
        $scope.newIDCard = {};
        $scope.newIDCard.urlIne = response;

        $scope.sendTarjeta.alias = "";
        $scope.sendTarjeta.tokenUsuario = "";
        $scope.reenvioTokenBan = true;

        $scope.getTokenMonedero();

        if (!$scope.$$phase) $scope.$apply();
    }

    $scope.serviceTokenMonedero = function()
    {
      $("#modalGetTokenMonedero").modal("show");
    }

    $scope.contadorTimeReenvioToken = function()
  	{
  		if($scope.timeReenvioToken == 0)
  		{
  			$scope.reenvioTokenBan = true;
  		}
  		else
  		{
  			$scope.timeReenvioToken = $scope.timeReenvioToken-1;
  			$timeout(function(){
  				$scope.contadorTimeReenvioToken();
  			},1000);
  		}
  	}

    $scope.serviceToken = {};
    $scope.reenvioTokenBan = true;
    $scope.getTokenMonedero = function(reenvio = false)
    {
      if(!$scope.reenvioTokenBan)
  		{
  			$scope.messageShow("Ya se ha solicitado un token, por favor espera un momento, vuelve a intentar en "+$scope.timeReenvioToken+" segundos.");
  			return;
  		}
      $scope.serviceToken.celular = $scope.celularToken;
      $scope.serviceToken.idTienda = parseInt(idTienda);
      let tarjeta = $recursosVM.divideTarjeta($scope.newCard.cardNumber);
      $scope.serviceToken.numTarjeta = tarjeta.inicio+"****"+tarjeta.fin;

      var RequestTokenMonedero = {
				"RequestSolicitudToken": $scope.serviceToken
			};

      let successServiceToken = function(objService)
      {
        if(reenvio)
				{
					$scope.messageShow("En unos momentos reenviaremos tu token.");
				}
        console.log("successServicePassword", objService);
				//Verificar error en el servicio
				if (objService.ResponseSolicitudToken.error && objService.ResponseSolicitudToken.error != "false") {
					$scope.messageShow('<strong>¡Error ' + objService.ResponseSolicitudToken.idError + '!</strong> ' + objService.ResponseSolicitudToken.msg);
				} else {
          $("#modalConfirmIDCard").modal("hide");
          $scope.reenvioTokenBan = false;
          $scope.timeReenvioToken = 60;
          $scope.contadorTimeReenvioToken();
					$scope.serviceTokenMonedero();
				}
      }

      let failFunctionServerToken = function(msg)
      {
        if (msg)
					$scope.messageShow(msg);
      }

      servicioPOSTTokenMonedero(JSON.stringify(RequestTokenMonedero), successServiceToken, failFunctionServerToken, "Obtener Token Monedero");

    }

    $scope.sendTarjeta = {};
    $scope.sendServiceTarjeta = function()
    {
      if($scope.sendTarjeta.alias && $scope.sendTarjeta.tokenUsuario)
      {
        $scope.sendTarjeta.idTienda = parseInt(idTienda);
        let tarjeta = $recursosVM.divideTarjeta($scope.newCard.cardNumber);
        $scope.sendTarjeta.numTarjeta = tarjeta.inicio+"****"+tarjeta.fin;
        $scope.sendTarjeta.fecha_expiracion = $scope.newCard.expiryMonth+"/"+String($scope.newCard.expiryYear).substr(-2);
        $scope.sendTarjeta.empresa = $scope.newCard.cardType;
        $scope.sendTarjeta.url_imagen = $scope.newCard.cardImage;
        $scope.sendTarjeta.url_ine = $scope.newIDCard.urlIne;
        $scope.sendTarjeta.nombre = "";
        $scope.sendTarjeta.curp = "";
        $scope.sendTarjeta.tokenUsuario = String($("#tokenUsuario").val());

        var RequestAddCard = {
  				"Request": $scope.sendTarjeta
  			};

        let successServiceToken = function(objService)
        {
  				//Verificar error en el servicio
  				if (objService.Response.error && objService.Response.error != "false") {
  					$scope.messageShow('<strong>¡Error ' + objService.Response.idError + '!</strong> ' + objService.Response.msg);
  				} else {
            $("#modalGetTokenMonedero").modal("hide");
  					$("#modalSuccessAddCard").modal("show");
            $scope.getCardMonedero();
  				}
        }

        let failFunctionServerToken = function(msg)
        {
          if (msg)
  					$scope.messageShow(msg);
        }

        servicioPOSTAddCard(JSON.stringify(RequestAddCard), successServiceToken, failFunctionServerToken, "Agregar Tarjeta");

      }
      else {
        $scope.messageShow('<strong>¡Error El alias y Token son obligatorios!</strong> ');
      }
    }


    function url2Base64(id,url, callback){
      window.resolveLocalFileSystemURL(url,function(fileEntry){
        fileEntry.file(function(file){
          var F=new FileReader();
          F.onload=function(f){
             $(id).attr("src",f.target.result);
            if(callback)
             callback();
          };
          F.readAsDataURL(file);
        });
      });
    }
    function _base64ToArrayBuffer(dataURI) {
      var BASE64_MARKER = ';base64,';


        var base64Index = dataURI.indexOf(BASE64_MARKER) + BASE64_MARKER.length;
        var base64 = dataURI.substring(base64Index);
        var raw = window.atob(base64);
        var rawLength = raw.length;
        var array = new Uint8Array(new ArrayBuffer(rawLength));

        for(var i = 0; i < rawLength; i++) {
          array[i] = raw.charCodeAt(i);
        }
        return array;

    }

    $scope.errorDatosScanCard = function()
    {
      $("#modalErrorScanCard").modal("show");
      $("#modalConfirmCard").modal("hide");
    }

    $scope.goMiNegocio = function()
    {
      $location.path("/mi-negocio-mosaico");
      if (!$scope.$$phase) $scope.$apply();
    }

    $scope.verRechazo = function(motivo)
    {
      $scope.messageErrorAddCard = motivo;
      $("#modalErrorAddCard").modal("show");
    }

    $scope.activeServiceToken = function()
  	{
  		$('#cambioCelular').modal("show");
  		$scope.serviceTokenCel = {};
  		$scope.serviceTokenCel.token = 0;
  	}

    $scope.sendServiceToken = function(reenvio = false)
  	{
  		if(!$scope.serviceTokenCel.nuevo || String($scope.serviceTokenCel.nuevo).length != 10 || !$Validate.isNumber($scope.serviceTokenCel.nuevo,true,true))
  		{
  			$scope.messageShow('<strong>¡Error!</strong> número nuevo incorrecto');
  			return;
  		}
  		var objectPapams = {
  			"IdUsuario": infoService.idUsuarioOrigen,
  			"IdDisp": infoService.macAddress,
  			"idApp": idAppMovil,
  			"IdOperacion": "8",
  			"Cifrado": true,
  			"AppVersion":versionApp
  		};

  		var objectCont = {
  			"idTienda": idTienda,
  			"type": "UCT",
  			"valorAnterior": "",
  			"valorActual": $scope.serviceTokenCel.nuevo,
  			"token": $scope.serviceTokenCel.token,
  		};

  		var fSuccess = function(dataEncripted) {
  			var objectRequestRegister = {
  				"request": {
  					"param": dataEncripted[0],
  					"cont": dataEncripted[1],
  					"@xmlns": "http://xml.netbeans.org/schema/entryEditRegistro"
  				}
  			};

  			var successServiceToken = function(objService) {
  				//Verificar error en el servicio
  				if(reenvio)
  				{
  					$scope.messageShow("El unos momentos reenviaremos tu código de activación");
  				}
  				if (objService.response.error && objService.response.error != "false") {
  					$scope.messageShow('<strong>¡Error ' + objService.response.idError + '!</strong> ' + objService.response.msg);
  					$('#cambioCelular').modal('hide');
  				} else {
  					$scope.serviceTokenCel.token = objService.response.msg;
  					$('#cambioCelular').modal('hide');
  					$scope.serviceEditCelular();
  				} //Fin ELSE objService.response.error
  			}; //Fin Function successService

  			var failFunctionServerToken = function(msg) {
  				if (msg)
  					$scope.messageShow(msg);
  				$('#modalLoading').modal('hide');
  			};
  			servicioPOSTEditRegistro(JSON.stringify(objectRequestRegister), successServiceToken, failFunctionServerToken, "Obtener Token");
  		};

  		var failFunction = function() {
  			$scope.messageShow('<strong>¡Error!</strong> No se logro procesar los datos.');
  			$('#cambioCelular').modal('hide');
  		};

  		encriptarThread([JSON.stringify(objectPapams), JSON.stringify(objectCont)], fSuccess, failFunction);
  	}

    $scope.serviceEditCelular = function()
  	{
  		$('#verificacionSMS').modal("show");
  	}

  	$scope.sendServiceCelular = function()
  	{
  		$( ".download_text" ).html( "Guardando información..." );
          $('#modalLoading').modal('show');

  		var objectPapams = {
  			"IdUsuario": infoService.idUsuarioOrigen,
  			"IdDisp": infoService.macAddress,
  			"idApp": idAppMovil,
  			"IdOperacion": "8",
  			"Cifrado": true,
  			"AppVersion":versionApp
  		};

  		var objectCont = {
  			"idTienda": idTienda,
  			"type": "UCP",
  			"valorAnterior": "",
  			"valorActual": $scope.serviceTokenCel.nuevo,
  			"token": $scope.serviceTokenCel.token,
  			"confirmacion": String($scope.serviceTokenCel.codigo)
  		};

  		var fSuccess = function(dataEncripted) {
  			var objectRequestRegister = {
  				"request": {
  					"param": dataEncripted[0],
  					"cont": dataEncripted[1],
  					"@xmlns": "http://xml.netbeans.org/schema/entryEditRegistro"
  				}
  			};

  			var successServiceCelular = function(objService) {
  				console.log("successServicePassword", objService);
  				//Verificar error en el servicio
  				if (objService.response.error && objService.response.error != "false") {
  					$scope.messageShow('<strong>¡Error ' + objService.response.idError + '!</strong> ' + objService.response.msg);
  					$('#verificacionSMS').modal('hide');
  					$('#modalLoading').modal('hide');
  				} else {
  					$('#verificacionSMS').modal('hide');
  					firebase.database().ref("perfiles/"+idTienda+"/general/celular").set(String($scope.serviceTokenCel.nuevo));
            firebase.database().ref("perfiles/"+idTienda+"/status").set(1);
  					$scope.openAddCard();
  				} //Fin ELSE objService.response.error
  			}; //Fin Function successService

  			var failFunctionServerCelular = function(msg) {
  				if (msg)
  					$scope.messageShow(msg);
  				$('#modalLoading').modal('hide');
  			};
  			servicioPOSTEditRegistro(JSON.stringify(objectRequestRegister), successServiceCelular, failFunctionServerCelular, "Obtener Token");
  		};

  		var failFunction = function() {
  			$scope.messageShow('<strong>¡Error!</strong> No se logro procesar los datos.');
  			$('#verificacionSMS').modal('hide');
  			$('#modalLoading').modal('hide');
  		};

  		encriptarThread([JSON.stringify(objectPapams), JSON.stringify(objectCont)], fSuccess, failFunction);
    }
    
    $scope.impPaySmart = function () {
      var objRefeferencia = {};
      objRefeferencia.numPay = $("htmldiv div:last-child").html()//infoService.idUsuarioOrigen;
      Plugin_POS.imprimirReferenciaBanco(function (data) { console.log(data) }, function (data) { console.log(data) }, ['Paynet', objRefeferencia]);
    }
    
    $scope.impBanSmart = function () {
      var objRefeferencia = {};
        objRefeferencia.numRef = infoService.idTienda//infoService.idUsuarioOrigen;
        Plugin_POS.imprimirReferenciaBanco(function(data){console.log(data)},function(data){console.log(data)},["Banorte",objRefeferencia]);
    }

}]);
