app.controller('movimientosBolsaControllerV2', function($scope, $location, $rootScope){



  $scope.getMovimientos = function(){
    var idTransaccion = generateIdTransaction(infoService.idUsuarioOrigen);
    var param = {};
    param.IdUsuario = parseInt(infoService.idUsuarioOrigen);
    param.IdDisp = infoService.macAddress;
    param.idApp = infoService.idAppMovil;
    param.IdTransaction = idTransaccion;
    param.AppVersion = infoService.versionApp;
    var jsonParam =  JSON.stringify(param);
    console.log(jsonParam);
    encriptarThread( jsonParam, function(paramEnc) {
      var cont = {};
      cont.tienda = parseInt(infoService.idTienda);
      //--- 3 Para movimientos de bolsa electronica, 4 Para bolsa de comisiones
      var today = ((new Date()).toLocaleString()).split(",")[0];
      var date = new Date();
      date.setDate(date.getDate() - 30);
      var dateString = date.toLocaleString().split(',')[0];
      var fecha_inicial = dateString.split('/')[1]+"/"+dateString.split('/')[0]+"/"+dateString.split('/')[2];
      var fecha_final = today.split('/')[1]+"/"+today.split('/')[0]+"/"+today.split('/')[2];

      var msg ="<?xml version='1.0' encoding='UTF-8' ?><rep_mov_be type='BDR' idTransSwitch='"+idTransaccion+"' idUsuarioOrigen='"+infoService.idUsuarioOrigen+"' aliasUsuarioOrigen='"+infoService.alias+"' idTiendaVM='"+infoService.idTienda+"'><tipo>3</tipo><fecha_inicial>"+fecha_inicial+"</fecha_inicial><fecha_final>"+fecha_final+"</fecha_final></rep_mov_be>"
      msg = msg.trim();
      cont.msg = msg;
      var conJson = JSON.stringify(cont);
      console.log(conJson);
      encriptacionVM.encriptar([conJson, infoService.key, function(contEnc){
        var request = {};
        var objectReq = {};
        objectReq.param = paramEnc;
        objectReq.cont = contEnc;
        objectReq.checksum = getChecksum();
        objectReq['@xmlns']  = "http://xml.netbeans.org/schema/entryAppD00TranslSchema";
        request['request'] = objectReq;
        console.log("objectReq","request="+JSON.stringify(request));
        servicioPOST("transaccion","request="+JSON.stringify(request),function(success){
          xmlDoc =$.parseXML( success );
          $xml = $( xmlDoc );
          $response = $xml.find( "response" );
          var objResponse = JSON.parse($response.text());

          desencriptarThread(objResponse.response.msg,function(ss){
            var x2js = new X2JS();
  					var objService = JSON.parse(x2js.xml_str2json(respService).response);
            console.log("swswsw",ss);
          },function(err){console.log(err);},null,null,infoService.key);
        },function(err){console.log(err);
          },"");
      }, null, null])

     }, null, null, passphrase);
     //    desencriptarThread(dataStr.response.msg, fDesencriptar, function(err){console.log(err);}, null, null, infoService.key);
    }

  };





    document.addEventListener("deviceready", movimientosBolsaReady, false);

    function movimientosBolsaReady(){
        $scope.getMovimientos();
    }

});
