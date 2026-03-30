app.controller('transaccionesQpayController', ['$scope', '$rootScope','$recursosVM',
  function($scope, $rootScope,$recursosVM) {

    $rootScope.backHeader=function(){
      window.location = "#mi-negocio-mosaico";
    }

    $rootScope.direccion = '/transacciones-tc';
    $scope.correoClienteEnvioVoucher = "";
    console.log("$rootScope.direccion",$rootScope.direccion);

    /***********************************************************************
    * Declaración de variables
    ***********************************************************************/

    $scope.view = {
      historial: {},
      mostrarCargando: true,
      arrTransacciones: [],
      referenciaTransaccionACancelar: '',
      transaccionACancelar: [],
      signaturePad: [],
      imageFirma: '',
      transaccionQpayDB: {}
    };

    $(".sidebar-right").removeClass("sidebar-open");

    $scope.init = function() {

      var fecha = new Date();
      var dd = fecha.getDate();
      var mm = fecha.getMonth()+1;

      var yyyy = fecha.getFullYear();
      if(dd<10){
          dd='0'+dd;
      }
      if(mm<10){
          mm='0'+mm;
      }
      var hoy = dd+'/'+mm+'/'+yyyy;

      //MES PASADO
      var fecha2 = new Date();
      fecha2.setDate(fecha2.getDate() - 1);
      var dd2 = fecha2.getDate();
      var mm2 = fecha2.getMonth()+1;

      var yyyy2 = fecha2.getFullYear();
      if(dd2<10){
          dd2='0'+dd2;
      }
      if(mm2<10){
          mm2='0'+mm2;
      }
      var mesPasado = dd2+'/'+mm2+'/'+yyyy2;

      qPayVM.qpayMethods([{
        'ambiente': qpayEnvironment
      }],'initEnvironment',$scope.mensajesTransaccion,$scope.errorCallback);
      qPayVM.qpayMethods([{'initDate': mesPasado, 'finalDate': hoy }],'qpObtenHistorial',$scope.callbackObtenerHistorial,$scope.errorCallback);

    };

    $scope.callbackObtenerHistorial = function(res) {
      $scope.view.mostrarCargando = false;
      $scope.view.historial = JSON.parse(res);
      $scope.view.historialArr = $scope.parseJsonToArray($scope.view.historial);
      $scope.view.arrTransacciones = [];


      for(i = 0; i < $scope.view.historialArr.length; i++){
        var valida = $scope.view.historialArr[i].CodigoTransaccion;
        if(valida!='10000'){
          var arrRefUsuario = $scope.view.historialArr[i].Referencia.split("VM");
          if(parseInt(arrRefUsuario[1], 10) == idTienda){
            $scope.view.historialArr[i].referenciaCompleta = $scope.view.historialArr[i].Referencia;
            $scope.view.historialArr[i].Referencia = arrRefUsuario[0];
            $scope.view.arrTransacciones.push($scope.view.historialArr[i]);

          }
        }
      }

      $scope.view.arrTransacciones.sort($scope.ordenarArreglo('Referencia', true, parseInt));

      for(x=0; x < $scope.view.arrTransacciones.length; x++){
        $scope.view.arrTransacciones[x].Referencia = String($scope.view.arrTransacciones[x].Referencia);
      }

      var arregloOrdenado = $scope.view.arrTransacciones;

      var results = [];
      for (var i = 0; i < arregloOrdenado.length - 1; i++) {
          if (arregloOrdenado[i + 1].Referencia == arregloOrdenado[i].Referencia) {
            if (arregloOrdenado[i].TipoMovimiento == 'Venta'){
              results.push(i);
            }
            else if(arregloOrdenado[i + 1].TipoMovimiento == 'Venta') {
              results.push(i + 1);
            }
          }
      }

      var ar = arregloOrdenado;
      for (var i = 0; i < results.length; i++) {
          var index = results[i];
          delete ar[index];
      }

      $scope.view.arrTransacciones = $scope.limpiarArreglo(ar);

      if (!$scope.$$phase) $scope.$apply();
    };

    $scope.validacionCancelacion = function(transaccion) {
      $scope.view.transaccionACancelar = transaccion;
      $scope.view.referenciaTransaccionACancelar = transaccion.Referencia;
      var arrayData = [$scope.view.transaccionACancelar.Referencia];

      dbSql.makeInDB("select sum(subtotal)-sum(descuento) as subtotal from tb_salidas_detalle_ventas_vm where idVenta=? ",arrayData,$scope.callbackSuccessSubtotal,function(err){ $scope.errorCallback('No se pudo realizar la cancelación intente de nuevo.'); });
    };

    $scope.callbackSuccessSubtotal = function(tx, res) {
      $scope.subtotalParaVm = res.rows[0].subtotal;
      $('#modalValidacionCancelacion').modal('show');
    };

    $scope.cancelarTransaccion = function() {
      var transaccion = $scope.view.transaccionACancelar;
      $('#modalValidacionCancelacion').modal('hide');
      $('#modalLoading').modal('show');
      qPayVM.qpayMethods([{
        transactionNumber : transaccion.NumeroTransaccion,
        amount : transaccion.Monto,
        approvalCode : transaccion.CodigoAprobacion,
        transactionDate : transaccion.FechaTransaccion,
        transactionHour : transaccion.HoraTransaccion,
        reference : transaccion.referenciaCompleta
      }],'qpRealizaCancelacion',$scope.callbackCancelacionTransaccion,$scope.errorCallback);
    };

    $scope.openCancelacionVoucherModal = function(){
      $scope.correoClienteEnvioVoucher = "";
      $('#cancelacionVoucherModal').modal('show');
    };

    $scope.enviarCancelacionEmail = function(){
      if($scope.correoClienteEnvioVoucher != ""){
       $('#cancelacionVoucherModal').modal('hide');
       var transaccion = $scope.view.transaccionACancelar;
       var modulo= "";
       var claveFormato = "QpayCancelEP";
       var referencia = $scope.correoClienteEnvioVoucher;
       var objVoucher = {
         'banco':transaccion.BancoEmisor,
         'afiliacion':transaccion.AID,
         'tienda':$rootScope.nombreMacario,
         'fecha':transaccion.FechaTransaccion,
         'hora':transaccion.HoraTransaccion,
         'transaccion':"APROBADA",
         'autorizacion':transaccion.CodigoAprobacion,
         'digitosTarjeta':"************"+transaccion.DigitosTarjeta,
         'importe':transaccion.Monto,
         'terminalID':"",
         'numeroControl':"",
         'referenciaAutorizador':transaccion.Referencia,
         'referenciaOriginal':transaccion.referenciaCompleta
       };
       var mensajeriaForm = {
                  'tipoEnvio'    :  1,
                  'modulo'       :  modulo,
                  'fechaEnvio'   :  $recursosVM.formatDatetoString(new Date(),"yyyy-mm-dd hh:mm:ss"),
                  'status'       :  1,
                  'info'         :  JSON.stringify(objVoucher),
                  'claveFormato' :  claveFormato,
                  'referencia'   :  referencia,
                  'idTienda'     :  String(idTienda),
                  'movilId'      :  infoService.idUsuarioOrigen
           };
           console.log("Objeto Envio:",mensajeriaForm);

           var newEnvioMensajeria = firebase.database().ref("envioMensajeria").push().key;
           firebase.database().ref("envioMensajeria/"+newEnvioMensajeria).set(mensajeriaForm);
           $scope.errorShow("<strong>Cancelación enviada</strong>");
       }else{
         $scope.errorShow("<strong>Favor de llenar el campo de correo correctamente.</strong>");
       }
    };

    $scope.imprimirCancelacionTPVqpay = function() {
        var arregloParaImprimir = [];

        arregloParaImprimir.push("Align_Center");
        arregloParaImprimir.push("BANORTE\n");
        arregloParaImprimir.push($scope.objCancelacion.Afiliacion+"\n");
        arregloParaImprimir.push("CANCELACION\n");
        // arregloParaImprimir.push("OPERACIONES EN LINEA\n");

        arregloParaImprimir.push("Compra realizada en :\n");
        arregloParaImprimir.push($rootScope.nombreMacario+"\n");
        if(infoService.ubicacion && infoService.ubicacion.estado){
          arregloParaImprimir.push($scope.removeAccents(infoService.ubicacion.calle)+" No. "+$scope.removeAccents(infoService.ubicacion.numero)+"\n");
          arregloParaImprimir.push("Col. "+$scope.removeAccents(infoService.ubicacion.colonia)+"\n");
          arregloParaImprimir.push($scope.removeAccents(infoService.ubicacion.ciudad)+" "+$scope.removeAccents(infoService.ubicacion.estado)+"\n");
          arregloParaImprimir.push("C.P.: "+$scope.removeAccents(infoService.ubicacion.cp)+"\n\n");
        }else{
          arregloParaImprimir.push("Laguna de Terminos 221 L04\n");
          arregloParaImprimir.push("Col. Granada\n");
          arregloParaImprimir.push("Miguel Hidalgo CDMX\n");
          arregloParaImprimir.push("C.P.: 11520\n\n");
        }

        arregloParaImprimir.push($scope.view.transaccionACancelar.FechaTransaccion+""+$scope.view.transaccionACancelar.HoraTransaccion+"\n\n");

        arregloParaImprimir.push("APROBADA "+$scope.objCancelacion.CodigoAprobacion+"\n");
        arregloParaImprimir.push("Align_Left");
        arregloParaImprimir.push("No. Tarjeta: ************"+$scope.view.transaccionACancelar.DigitosTarjeta+"\n")
        arregloParaImprimir.push("Importe: "+$scope.view.transaccionACancelar.Monto+"\n\n");;

        arregloParaImprimir.push("TERMINAL ID: "+$scope.objCancelacion.TerminalID+"\n");
        arregloParaImprimir.push("NO. DE CONTROL: "+$scope.objCancelacion.NumeroControl+"\n");
        arregloParaImprimir.push("REFERENCIA: "+$scope.objCancelacion.Referencia+"\n");
        // arregloParaImprimir.push("REFERENCIA ORIGINAL: "+$scope.view.transaccionACancelar.referenciaCompleta+"\n\n\n");

        // arregloParaImprimir.push("Align_Center");
        // arregloParaImprimir.push("www.qpay.mx\n");
        // arregloParaImprimir.push("Teléfono: (81)8401-9980 (81)8407-9981\n");
        // arregloParaImprimir.push("01-800-581-7696\n");
        // arregloParaImprimir.push("hola@qpay.mx\n");

        //PluginPuertosTPV.imprimir(arregloParaImprimir);
    };

    $scope.callbackCancelacionTransaccion = function(res) {
      $('#modalLoading').modal('hide');
      var objCancelacion = JSON.parse(res);
      $scope.objCancelacion = objCancelacion;
      if(objCancelacion.CodigoTransaccion != '10000')
        return $scope.errorShow("<strong>"+objCancelacion.DescripcionCodigo+"</strong>");
      $scope.errorShow("<strong>Cancelación exitosa</strong>");
      $scope.openCancelacionVoucherModal();
      if($rootScope.isTPV)
      $scope.imprimirCancelacionTPVqpay();
      $scope.guardarTransaccionEnVm();

      $scope.recargaTransacciones();
    };

    $scope.abrirFirmaDigitalCancelaciones = function(transaccion) {
      $scope.view.transaccion = transaccion;
      $('#modalFirmaClienteCancelaciones').modal({backdrop: 'static', keyboard: false});
      $scope.createSign();
    };

    /***********************************************************************
  	* Funciones para firma
  	***********************************************************************/

    $scope.createSign = function() {
  		$('#modalFirmaClienteCancelaciones').modal({backdrop: 'static', keyboard: false});
  		var wrapper = document.getElementById("signature-pad-cancelaciones"),
  		    clearButton = wrapper.querySelector("[data-action=clear]"),
  		    saveButton = wrapper.querySelector("[data-action=save]"),
  		    canvas = wrapper.querySelector("canvas"),
  		    signaturePad;

  		$scope.view.signaturePad = new SignaturePad(canvas);
  		window.onresize = $scope.resizeCanvas();
  		$scope.resizeCanvas();
  	};

    $scope.resizeCanvas = function() {
  	  var ratio =  Math.max(window.devicePixelRatio || 1, 1);
  	  canvas.width = canvas.offsetWidth;
  	  canvas.height = canvas.offsetHeight;
  	  canvas.getContext("2d").scale(ratio, ratio);
  	};

  	$scope.guardarFirma = function() {

    	$scope.signature = $scope.view.signaturePad.toDataURL();
  		if ($scope.signature) {
  			var image = $scope.signature.split(",")[1];
        var imageBase64 = 'iVBORw0KGgoAAAANSUhEUgAAASwAAACWCAYAAABkW7XSAAAEYklEQVR4Xu3UAQkAAAwCwdm/9HI83BLIOdw5AgQIRAQWySkmAQIEzmB5AgIEMgIGK1OVoAQIGCw/QIBARsBgZaoSlAABg+UHCBDICBisTFWCEiBgsPwAAQIZAYOVqUpQAgQMlh8gQCAjYLAyVQlKgIDB8gMECGQEDFamKkEJEDBYfoAAgYyAwcpUJSgBAgbLDxAgkBEwWJmqBCVAwGD5AQIEMgIGK1OVoAQIGCw/QIBARsBgZaoSlAABg+UHCBDICBisTFWCEiBgsPwAAQIZAYOVqUpQAgQMlh8gQCAjYLAyVQlKgIDB8gMECGQEDFamKkEJEDBYfoAAgYyAwcpUJSgBAgbLDxAgkBEwWJmqBCVAwGD5AQIEMgIGK1OVoAQIGCw/QIBARsBgZaoSlAABg+UHCBDICBisTFWCEiBgsPwAAQIZAYOVqUpQAgQMlh8gQCAjYLAyVQlKgIDB8gMECGQEDFamKkEJEDBYfoAAgYyAwcpUJSgBAgbLDxAgkBEwWJmqBCVAwGD5AQIEMgIGK1OVoAQIGCw/QIBARsBgZaoSlAABg+UHCBDICBisTFWCEiBgsPwAAQIZAYOVqUpQAgQMlh8gQCAjYLAyVQlKgIDB8gMECGQEDFamKkEJEDBYfoAAgYyAwcpUJSgBAgbLDxAgkBEwWJmqBCVAwGD5AQIEMgIGK1OVoAQIGCw/QIBARsBgZaoSlAABg+UHCBDICBisTFWCEiBgsPwAAQIZAYOVqUpQAgQMlh8gQCAjYLAyVQlKgIDB8gMECGQEDFamKkEJEDBYfoAAgYyAwcpUJSgBAgbLDxAgkBEwWJmqBCVAwGD5AQIEMgIGK1OVoAQIGCw/QIBARsBgZaoSlAABg+UHCBDICBisTFWCEiBgsPwAAQIZAYOVqUpQAgQMlh8gQCAjYLAyVQlKgIDB8gMECGQEDFamKkEJEDBYfoAAgYyAwcpUJSgBAgbLDxAgkBEwWJmqBCVAwGD5AQIEMgIGK1OVoAQIGCw/QIBARsBgZaoSlAABg+UHCBDICBisTFWCEiBgsPwAAQIZAYOVqUpQAgQMlh8gQCAjYLAyVQlKgIDB8gMECGQEDFamKkEJEDBYfoAAgYyAwcpUJSgBAgbLDxAgkBEwWJmqBCVAwGD5AQIEMgIGK1OVoAQIGCw/QIBARsBgZaoSlAABg+UHCBDICBisTFWCEiBgsPwAAQIZAYOVqUpQAgQMlh8gQCAjYLAyVQlKgIDB8gMECGQEDFamKkEJEDBYfoAAgYyAwcpUJSgBAgbLDxAgkBEwWJmqBCVAwGD5AQIEMgIGK1OVoAQIGCw/QIBARsBgZaoSlAABg+UHCBDICBisTFWCEiBgsPwAAQIZAYOVqUpQAgQMlh8gQCAjYLAyVQlKgIDB8gMECGQEDFamKkEJEDBYfoAAgYyAwcpUJSgBAgbLDxAgkBEwWJmqBCVAwGD5AQIEMgIGK1OVoAQIGCw/QIBARsBgZaoSlACBB1YxAJfjJb2jAAAAAElFTkSuQmCC';
        if(image == imageBase64)
          return $scope.errorShow(" <strong>Favor de firmar</strong> ");

        $('#modalFirmaClienteCancelaciones').modal('hide');
        $('#modalLoading').modal('show');
  		  $( ".download_text" ).html( "Guardando firma" );

  			var imageArray = $scope.base64ToArrayBuffer(image);
  			var jsonImage = {imageArray};

  			qPayVM.qpayMethods([{
  				'transactionNumber': $scope.view.transaccion.NumeroTransaccion,
  				'binSign': image,
  				'aprovationCode': 	$scope.view.transaccion.CodigoAprobacion,
  				'transactionDate': $scope.view.transaccion.FechaTransaccion,
  				'transactionHour': $scope.view.transaccion.HoraTransaccion,
    			'voucher': 0
			  }],'qpProcesaFirma',$scope.callBackRegresaFirma,$scope.errorCallback);
  		}
  	};

  	$scope.borrarFirma = function() {
  		$scope.view.signaturePad.clear();
  	};

  	$scope.callBackRegresaFirma = function(res) {
      $('#modalLoading').modal('hide');
      $scope.recargaTransacciones();
  		$scope.errorShow(" <strong>Firma guardada exitosamente</strong> ");
  	};

  	/***********************************************************************
  	* Funciones para guardar datos de cancelación (Servicios)
  	************************************************************************
  	* Aqui se encuentran las funciones ya antes creadas para gaurdar los
  	* datos de la transaccion en nuestra base de datos
  	***********************************************************************/

  	$scope.guardarTransaccionEnVm = function() {
  		getNewParamServiceThread($scope.errorCallback, $scope.getNewParamServiceThreadSuccess, keytransactionMovile);
  	};

  	$scope.getNewParamServiceThreadSuccess = function(res) {
  		$scope.paramQpayService = res;
      var subtotal = 0;

  		var transaccionQpay = $scope.transaccionQpay;
  		var contenido = {};
  		var objArrQpay = {
        "CodigoTransaccion": $scope.objCancelacion.CodigoTransaccion,
        "NumeroTransaccion": $scope.objCancelacion.NumeroTransaccion,
        "HoraTransaccion": $scope.objCancelacion.HoraTransaccion,
        "FechaTransaccion": $scope.objCancelacion.FechaTransaccion,
        "DescripcionCodigo": $scope.objCancelacion.DescripcionCodigo,
        "CodigoAprobacion": $scope.objCancelacion.CodigoAprobacion,
        "Monto": $scope.view.transaccionACancelar.Monto,
        "Referencia": $scope.view.transaccionACancelar.referenciaCompleta,
        "TipoOperacion": "C",
        "DigitosTarjeta": $scope.view.transaccionACancelar.DigitosTarjeta,
        "Titular": ($scope.view.transaccionACancelar.Titular) ? $scope.view.transaccionACancelar.Titular : "No Disponible",
        "subtotal": $scope.subtotalParaVm
      };
  		var QPay = [objArrQpay];
  		var ListaQPay = {QPay};
  		var versionComisiones = $rootScope.versionComisiones;
  		var InfoTransaccion = {
  											"name": "",
  											"type": "EQY",
  											"idTipoPago": "2",
  											"idTransSwitch": generateIdTransaction(infoService.idUsuarioOrigen)
  										};
  		var Transaccion = {
  			"Transaccion": {InfoTransaccion,versionComisiones,ListaQPay}
  		};
      $scope.transaccionQpayDB = objArrQpay;
  		encriptarThread(JSON.stringify(Transaccion),$scope.encriptarThreadSuccess, $scope.errorCallback, null, null, infoService.key);
  	};

  	$scope.encriptarThreadSuccess = function(contenidoEncriptado) {
  		var requestService = {"request":
  					{
  						 "param" : $scope.paramQpayService,
  						 "cont" : contenidoEncriptado,
  					 	 "@xmlns":"http://xml.netbeans.org/schema/genericEntranceSchema"
  					 }
  				};
  		servicioPOSTMovil(JSON.stringify(requestService),$scope.servicioPOSTMovilSuccess,$scope.servicioPOSTMovilError,"Pago de Servicios");
  	};

	$scope.servicioPOSTMovilError = function () {
		$scope.errorCallback();
  		var objQpay = {
  			type:"transaccionQpay",
			timestamp: 0,
			object: JSON.stringify($scope.transaccionQpayDB)
  		};
  		dbSql.insertRow("Synchronization", objQpay, $scope.sincronizacionDblocal);
  		$scope.sincronizacionDblocal();
  	};

  	$scope.servicioPOSTMovilSuccess = function(res) {
  		desencriptarThread(res.response.msg,$scope.desencriptarThreadSuccess, $scope.errorCallbackDesencriptarQpay, null, null, infoService.key);
  	};

  	$scope.errorCallbackDesencriptarQpay = function () {
  		var objQpay = {
  			type:"transaccionQpay",
        timestamp: 0,
        object: JSON.stringify($scope.transaccionQpayDB)
  		};
  		dbSql.insertRow("Synchronization", objQpay, $scope.sincronizacionDblocal);
  		$scope.sincronizacionDblocal();
  	};

  	$scope.desencriptarThreadSuccess = function(res) {
  	var transaccion = JSON.parse(res).ListaTransacciones;
  	    $scope.transaccionesServicioVMQpay = transaccion;

    var transaccionesServicioVMQpayArray = null;
    if(Array.isArray($scope.transaccionesServicioVMQpay.TransaccionQPay))
      transaccionesServicioVMQpayArray = $scope.transaccionesServicioVMQpay.TransaccionQPay;
    else
      transaccionesServicioVMQpayArray = new Array($scope.transaccionesServicioVMQpay.TransaccionQPay);

      if(!transaccionesServicioVMQpayArray[0].guardada) {
        var objQpay = {
          type:"transaccionQpay",
          timestamp: 0,
          object: JSON.stringify($scope.transaccionQpayDB)
        };
        dbSql.insertRow("Synchronization", objQpay, $scope.sincronizacionDblocal);
      }
  	};

  	$scope.sincronizacionDblocal = function() {
  		var arrayColumns=["*"];
  		var condition="type = ? LIMIT 20";
  		var arrayData = ['transaccionQpay'];
  		dbSql.selectRows("Synchronization", arrayColumns, condition, arrayData, $scope.selectRowsSuccess);
  	};

  	$scope.selectRowsSuccess = function(fx, res) {
  	};

    /***********************************************************************
    * Funciones generales
    ************************************************************************
    * Funciones generales utilizadas por funciones en este controlador
    ***********************************************************************/

    $scope.ordenarArreglo = function(field, reverse, primer){

       var key = primer ?
           function(x) {return primer(x[field])} :
           function(x) {return x[field]};

       reverse = !reverse ? 1 : -1;

       return function (a, b) {
           return a = key(a), b = key(b), reverse * ((a > b) - (b > a));
         }
    }

    $scope.limpiarArreglo = function(actual) {
      var newArray = new Array();
      for (var i = 0; i < actual.length; i++) {
        if (actual[i]) {
          newArray.push(actual[i]);
        }
      }
      return newArray;
    };

    $scope.checkAndAdd = function(arr, name) {

      var id = arr.length + 1;
      var found = arr.some(function (el) {
        return el.username === name;
      });
      if (!found) { arr.push({ id: id, username: name }); }
    };

    $scope.base64ToArrayBuffer = function (base64) {
      var raw = window.atob(base64);
      var rawLength = raw.length;
      var array = new Uint8Array(new ArrayBuffer(rawLength));

      for(i = 0; i < rawLength; i++) {
        array[i] = raw.charCodeAt(i);
      }
      return array;
  	};

    $scope.recargaTransacciones = function() {
      $scope.init();
    };

    $scope.parseJsonToArray = function(json) {
      var arr = [];

      for(var x in json){
        arr.push(json[x]);
      }
      return arr;
    };

  	$scope.errorCallback = function(err) {
  		$('#modalLoading').modal('hide');
      $scope.view.mostrarCargando = false;
  		$scope.errorShow(" <strong>¡Ups!</strong> "+err);
  	};

    $scope.errorShow = function(msgError){
  		navigator.vibrate(60);
  		$scope.messageShow(msgError);
  	};

    /***********************************************************************
    * Inicialización de función
    ***********************************************************************/

    $scope.init();
  }
]);
