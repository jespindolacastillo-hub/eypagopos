//////////////
//CONSTANTES
//////////////
var salt = "bba6b9930818ac6f53323931b61ee936";
var passphrase = "4ppDooc1ph3rk3y1";
var keytransactionMovile = "liJ87Yh45it9hj88";
var checksum = "78e47f384e70682a6cdc8989fb3c7fe7";
var iterationCount = 1000;
var keySize = 128;

var keytransaction = "Usu41210VMw0v1l1";
var issuerpaynet = "000173";//"000038";
tokenPushNotification = "null";
var deviceBluetooth = null;

////////
//URLs
////////

var ambienteFlag = 3;
// 1 Desarrollo
// 2 QA
// 3 Producción

switch (ambienteFlag) {
    case 1:
        /*Desarrollo*/

        var urlService = "http://desa.vmtechmex.net:8185/AppD00EntryPoint/";
        var urlServiceRespaldoVentas = "http://desa.vmtechmex.net:8185/AppD00EntryPoint/RespaldoVentas";
        var urlServiceSync = "http://desa.vmtechmex.net:8185/AppD00EntryPoint/Sync";
        var urlGenericEntrance = "http://desa.vmtechmex.net:8100/AppD00EntryPoint/genericEntrance";
        var urlRegisterUser = "http://desa.vmtechmex.net:85/AppD00EntryPoint/registroSinTPV";
        var urlTokenRegistro = "http://desa.vmtechmex.net:89/AppD00EntryPoint/getToken";
        var urlEditarRegistro = "http://desa.vmtechmex.net:89/AppD00EntryPoint/editRegistro";
        var urlRecuperaTienda = "http://desa.vmtechmex.net:89/AppD00EntryPoint/recuperaTienda";
        var urlAfiliacionSap = "https://yj67ou11b5.execute-api.us-east-1.amazonaws.com/production/afiliacionSAP";
        var urlLandingPage = "http://desa.vmtechmex.net:8094/landing-page-web/app/resource/track/saveEvent";
        urlSocialEngine = "http://redvm.vmtechmex.net";
        versionComisiones = "9.0";
        ambienteDevices = "Desarrollo";
        var urlRferenciaBancomer = "http://desa.vmtechmex.net:88/AppD00EntryPoint/referenciaBancomer";
        var urlrecargaBolsaElectronica = "http://desa.vmtechmex.net:88/AppD00EntryPoint/recargaBolsaElectronica";
        var urlAltaProductos = "http://desa.vmtechmex.net:8082/AppD00EntryPoint/productosVM"; //
        var precargaS3 = 'prod-backups-vmtechmex.net';
        // var urlPagoTarjetaTPV = "http://desa.vmtechmex.net:9698/genericEntrance";
        var urlPreciosObligados="http://desa.vmtechmex.net:85/AppD00EntryPoint/preciosObligados";
        var urlGetTokenMonedero = "http://desa.vmtechmex.net:85/AppD00EntryPoint/solicitudTokenTarjeta";
        var urlBajaTarjeta = "http://desa.vmtechmex.net:85/AppD00EntryPoint/bajaTarjetaTienda";
        var urlAddCard = "http://desa.vmtechmex.net:85/AppD00EntryPoint/validaTokenTarjeta";
        var urlInvitedRegistered= "https://desa.vmtechmex.net:8198/SpocEntryPoint/RegistraTiendaInvitacion";
        var urlShareApp = "https://desa.vmtechmex.net:8198/SpocEntryPoint/GetCodigoInvitacion";

        var urlGetStats = "https://wsreux63a2.execute-api.us-east-1.amazonaws.com/devlaguilar/desempenioTA";
        var urlDescargaCatalogos ="https://4ju5n9p5o0.execute-api.us-east-1.amazonaws.com/devlaguilar/catalogosVM";
        var urlServicioTerminosYastas ="https://4ju5n9p5o0.execute-api.us-east-1.amazonaws.com/production/terminos";
        var keyConekta = "key_J5CBy5kJkgv1rqsAsXiFfaw";
        var urlConsultaSaldos ="https://b9ign89v15.execute-api.us-east-1.amazonaws.com/omar/consultaSaldo";
        var urlRecargaTA ="https://b9ign89v15.execute-api.us-east-1.amazonaws.com/omar/recargaTA";
        var urlTelepeajes ="https://b9ign89v15.execute-api.us-east-1.amazonaws.com/omar/ventaProductos";
        var urlRecargaPS ="https://b9ign89v15.execute-api.us-east-1.amazonaws.com/omar/pagoServicios";
        var urlGetExistenciasServer = "https://4ju5n9p5o0.execute-api.us-east-1.amazonaws.com/devlaguilar/existenciasVM";
        var urlVentaTE = "https://b9ign89v15.execute-api.us-east-1.amazonaws.com/omar/ventaTE";
        var urlGetCodeToShare = "http://desa.vmtechmex.net:85/AppD00EntryPoint/codigoInvitacion";
        var urlBuscaInvitacion = "http://desa.vmtechmex.net:85/AppD00EntryPoint/buscaInvitacion";
        var urlConsultaMovimientosME = "https://b9ign89v15.execute-api.us-east-1.amazonaws.com/omar/consultaMovimientosME";
        var urlConsultaTiendasRed = "https://b9ign89v15.execute-api.us-east-1.amazonaws.com/omar/getInvitadosRed";
        var urlTransferenciaSaldosRed = "https://b9ign89v15.execute-api.us-east-1.amazonaws.com/omar/transferenciaBolsa";
        var urlPedidos = "https://rucwgopay7.execute-api.us-east-1.amazonaws.com/laguilar/pedidos/";
        var urlInvRotacion = "https://ryar680mue.execute-api.us-east-1.amazonaws.com/omar/getInvRot";
        var urlSync = "https://ryar680mue.execute-api.us-east-1.amazonaws.com/omar/sync";
        var urlMovInv =  "https://ryar680mue.execute-api.us-east-1.amazonaws.com/omar/movInventario";

        /*Initialize Firebase*/
        var fireBaseConfig = {
            apiKey: "AIzaSyDYWE4y7ID2BbZDX0h17hudV7BBqm3rmA4",
            authDomain: "vmdesa-a1cbd.firebaseapp.com",
            databaseURL: "https://vmdesa-a1cbd.firebaseio.com",
            storageBucket: "vmdesa-a1cbd.appspot.com",
            messagingSenderId: "422342719580"
        };
        var qpayEnvironment = "prod";

        var s3Config = {};

        break;

    case 2:
        /*QA*/

        break;

    case 3:
        /*Producción*/
        var urlService = "https://ssl2.vmtechmex.net:8185/AppD00EntryPoint/";
        var urlServiceRespaldoVentas = "https://ssl2.vmtechmex.net:8103/AppD00EntryPoint/RespaldoVentas";
        var urlServiceSync = "https://ssl2.vmtechmex.net:8104/AppD00EntryPoint/Sync";
        var urlGenericEntrance = "https://ssl2.vmtechmex.net:8100/AppD00EntryPoint/genericEntrance";
        var urlRegisterUser = "https://ssl2.vmtechmex.net:85/AppD00EntryPoint/registroSinTPV";
		var urlTokenRegistro = "https://ssl2.vmtechmex.net:89/AppD00EntryPoint/getToken";
        var urlEditarRegistro = "https://ssl2.vmtechmex.net:89/AppD00EntryPoint/editRegistro";
        var urlRecuperaTienda = "https://ssl2.vmtechmex.net:89/AppD00EntryPoint/recuperaTienda";
        var urlAfiliacionSap = "https://yj67ou11b5.execute-api.us-east-1.amazonaws.com/production/afiliacionSAP";
        urlSocialEngine = "http://redvm.vmtechmex.net";
        versionComisiones = "9.0";
        ambienteDevices = "Producción";
        var urlRferenciaBancomer = "https://ssl2.vmtechmex.net:88/AppD00EntryPoint/referenciaBancomer";
        var urlrecargaBolsaElectronica = "https://ssl2.vmtechmex.net:88/AppD00EntryPoint/recargaBolsaElectronica";
        var urlAltaProductos = "https://ssl2.vmtechmex.net:8082/AppD00EntryPoint/productosVM";
        var precargaS3 = 'prod-backups-vmtechmex.net';
        // var urlPagoTarjetaTPV = "https://ssl2.vmtechmex.net:9698/genericEntrance";
        var urlPreciosObligados="https://ssl2.vmtechmex.net:85/AppD00EntryPoint/preciosObligados";
        var urlChatBot = "https://ssl2.vmtechmex.net:8094/landing-page-web/app/chatBot";
        var urlGetTokenMonedero = "https://ssl2.vmtechmex.net:85/AppD00EntryPoint/solicitudTokenTarjeta";
        var urlBajaTarjeta = "https://ssl2.vmtechmex.net:85/AppD00EntryPoint/bajaTarjetaTienda";
        var urlAddCard = "https://ssl2.vmtechmex.net:85/AppD00EntryPoint/validaTokenTarjeta";
        var urlInvitedRegistered= "https://ssl.vmtechmex.net:8198/SpocEntryPoint/RegistraTiendaInvitacion";
        var urlShareApp = "https://ssl.vmtechmex.net:8198/SpocEntryPoint/GetCodigoInvitacion";
        var urlGetStats = "https://wsreux63a2.execute-api.us-east-1.amazonaws.com/production/desempenioTA";
        var urlDescargaCatalogos ="https://4ju5n9p5o0.execute-api.us-east-1.amazonaws.com/production/catalogosVM";
        var keyConekta = "key_J5CBy5kJkgv1rqsAsXiFfaw";
        var urlConsultaSaldos ="https://b9ign89v15.execute-api.us-east-1.amazonaws.com/production/consultaSaldo";
        var urlRecargaTA ="https://b9ign89v15.execute-api.us-east-1.amazonaws.com/production/recargaTA";
        var urlTelepeajes ="https://b9ign89v15.execute-api.us-east-1.amazonaws.com/production/ventaProductos";
        var urlRecargaPS ="https://b9ign89v15.execute-api.us-east-1.amazonaws.com/production/pagoServicios";
        var urlGetExistenciasServer = "https://4ju5n9p5o0.execute-api.us-east-1.amazonaws.com/production/existenciasVM";
        var urlBillPocket = "https://b9ign89v15.execute-api.us-east-1.amazonaws.com/production/billPocket";
        var urlVentaTE = "https://b9ign89v15.execute-api.us-east-1.amazonaws.com/production/ventaTE";
        var urlGetCodeToShare = "https://ssl2.vmtechmex.net:85/AppD00EntryPoint/codigoInvitacion";
        var urlBuscaInvitacion = "https://ssl2.vmtechmex.net:85/AppD00EntryPoint/buscaInvitacion";
        var urlConsultaMovimientosME = "https://b9ign89v15.execute-api.us-east-1.amazonaws.com/production/consultaMovimientosME";
        var urlConsultaTiendasRed = "https://b9ign89v15.execute-api.us-east-1.amazonaws.com/production/getInvitadosRed";
        var urlTransferenciaSaldosRed = "https://b9ign89v15.execute-api.us-east-1.amazonaws.com/production/transferenciaBolsa";
        var urlPedidos = "https://rucwgopay7.execute-api.us-east-1.amazonaws.com/production/pedidos/";
        var urlInvRotacion = "https://ryar680mue.execute-api.us-east-1.amazonaws.com/production/getInvRot";
        var urlSync = "https://ryar680mue.execute-api.us-east-1.amazonaws.com/production/sync";
        var urlMovInv =  "https://ryar680mue.execute-api.us-east-1.amazonaws.com/production/movInventario";

        /*Initialize Firebase*/
        var fireBaseConfig = {
            apiKey: "AIzaSyCBexkQJJ2KiGvMU-07t-drU24F-3pKGOw",
            authDomain: "virtualmarket-44837.firebaseapp.com",
            databaseURL: "https://virtualmarket-44837.firebaseio.com",
            storageBucket: "virtualmarket-44837.appspot.com",
            messagingSenderId: "655283140242"
        };
        var qpayEnvironment = "prod";

        var s3Config = {};
        break;

}

//ENCRIPTAR
/////////////
function getChecksum() {
    // return "78e47f384e70682a6cdc8989fb3c7fe7";
    return "";
}

function encriptarThread(variable, functionSuccess, functionError, infoInObject, checksumInterno, key) {
    passphraseUse = "";
    /////////////
    if (key)
        passphraseUse = key;
    else
        passphraseUse = passphrase;

    encriptacionVM.encriptar([variable, passphraseUse, functionSuccess, functionError, infoInObject]);

}

function desencriptarThread(variable, functionSuccess, functionError, infoInObject, checksumInterno, key) {
    passphraseUse = "";
    if (key)
        passphraseUse = key;
    else
        passphraseUse = passphrase;

    encriptacionVM.desencriptar([variable, passphraseUse, functionSuccess, functionError, infoInObject]);

}
/*Encriptacion Crypto*/
function desencriptarOldThread(variable, functionSuccess, functionError, infoInObject, checksumInterno, key) {
    checksumUse = "";
    passphraseUse = "";
    if (checksumInterno)
        checksumUse = checksumInterno;
    else
        checksumUse = checksum;
    if (key)
        passphraseUse = key;
    else
        passphraseUse = passphrase.substring(0, passphrase.length - 1);

    Plugins.desencriptar([variable, checksumUse, passphraseUse, functionSuccess, functionError, infoInObject]);

}
/*Encriptacion Crypto End*/


/////////////
//SERVICIOS
/////////////

function servicioPOST(peticion, datos, metodo, metodoFail, accionService) {
    $.ajax({
        url: urlService + peticion,
        // method:"POST",
        type: 'POST',
        data: datos,
        crossDomain: true,
        beforeSend: function(xhr, settings) {
            console.log("loading Servicio Web ....");
        }
    }).always(function(xhr, status) {
        console.log("Terminado, Servicio Web ....");
    }).fail(function(xhr, status, error) {
        if (accionService)
            sendAnalyticEvent('Consumo de Servicio', accionService, "error por internet");

        if (metodoFail)
            metodoFail('<strong>¡Error!</strong> Verifique su conexión a internet e intente nuevamente.');
    }).done(function(data, status, xhr) {
        console.log(data);
        console.log(status);
        console.log(xhr);
        if (data != null && data != "") {
            try {
                metodo(data);
            } catch (err) {
                if (accionService)
                    sendAnalyticEvent('Consumo de Servicio', accionService, "error en la respuesta del servicio");

                if (metodoFail)
                    metodoFail('<strong>¡Error!</strong> La respuesta del servidor genero un error, intente nuevamente.');
            }
        } else {
            if (accionService)
                sendAnalyticEvent('Consumo de Servicio', accionService, "error null en la respuesta del servidor");

            if (metodoFail)
                metodoFail('<strong>¡Error en la conexión del servidor!</strong> Verifique su conexión a internet e intente nuevamente.');
        }
    });
}

function primerServicioPOSTGeneral(urlServ, datos, metodo, metodoFail, accionService) {
    $.ajax({
        url: urlServ,
        type: 'POST',
        data: datos,
        crossDomain: true,
        beforeSend: function(xhr, settings) {
            console.log("loading Servicio Web ....");
        }
    }).always(function(xhr, status) {
        console.log("Terminado, Servicio Web ....");
    }).fail(function(xhr, status, error) {
        if (accionService)
            sendAnalyticEvent('Consumo de Servicio', accionService, "error por internet");

        if (metodoFail)
            metodoFail('<strong>¡Error!</strong> Verifique su conexión a internet e intente nuevamente.');
    }).done(function(data, status, xhr) {
        console.log(data);
        console.log(status);
        console.log(xhr);
        if (data != null && data != "") {
            try {
                metodo(data);
            } catch (err) {
                if (accionService)
                    sendAnalyticEvent('Consumo de Servicio', accionService, "error en la respuesta del servicio");

                if (metodoFail)
                    metodoFail('<strong>¡Error!</strong> La respuesta del servidor genero un error, intente nuevamente.');
            }
        } else {
            if (accionService)
                sendAnalyticEvent('Consumo de Servicio', accionService, "error null en la respuesta del servidor");

            if (metodoFail)
                metodoFail('<strong>¡Error en la conexión del servidor!</strong> Verifique su conexión a internet e intente nuevamente.');
        }
    });
}

function servicioPOSTMovil(datos, metodo, metodoFail, accionService,timeout=0) {
    console.log("servicioPOSTMovil ...");
    // setRequestHeader('Accept','application/json; charset=utf-8');
    $.ajax({
        url: urlGenericEntrance,
        timeout:timeout,
        method: "POST",
        type: 'POST',
        data: "request="+datos,
        //dataType: "JSON",
        crossDomain: true,
        beforeSend: function(xhr, settings) {
            // xhr.setRequestHeader("Content-Type", "application/json");
            // xhr.setRequestHeader("Accept", "application/json");
            console.log("loading Servicio Web ....");
        }
    }).always(function(xhr, status) {
        console.log("Terminado, Servicio Web ....");
    }).fail(function(xhr, status, error) {
        if (metodoFail)
            metodoFail('<strong>¡Error!</strong> Verifique su conexión a internet e intente nuevamente.');
    }).done(function(data, status, xhr) {
        console.log(data);
        console.log(status);
        console.log(xhr);
        if (data != null && data != "") {
            try {
                // metodo(data);
                var x2js = new X2JS();
                var objService = JSON.parse(x2js.xml_str2json(new XMLSerializer().serializeToString(data)).response);
                metodo(objService);
            } catch (err) {
                if (metodoFail)
                    metodoFail('<strong>¡Error!</strong> La respuesta del servidor genero un error, intente nuevamente.');
            }
        } else {
            if (metodoFail)
                metodoFail('<strong>¡Error en la conexión del servidor!</strong> Verifique su conexión a internet e intente nuevamente.');
        }
    });
}
// function servicioPOST(peticion,datos,metodo, metodoFail){
// 	console.log("servicioPOST ...");
// 	servicioGeneral(urlService+peticion,datos,metodo, metodoFail);
// }
// function servicioPOSTMovil(datos,metodo, metodoFail){
// 	console.log("servicioPOSTMovil ...");
// 	servicioGeneral(urlGenericEntrance,datos,metodo, metodoFail);
// }
function servicioPOSTRegistro(datos, metodo, metodoFail, accionService) {
    console.log("servicioPOSTRegistro ...");
    servicioGeneralEntryPoint(urlRegisterUser, datos, metodo, metodoFail, accionService);
}

function servicioPOSTTokenRegistro(datos, metodo, metodoFail, accionService) {
    console.log("servicioPOSTTokenRegistro ...");
    servicioGeneralEntryPoint(urlTokenRegistro, datos, metodo, metodoFail, accionService);
}

function servicioPOSTBuscaInvitacion(datos, metodo, metodoFail, accionService) {
    console.log("servicioPOSTBuscaInvitacion ...");
    servicioGeneralEntryPoint(urlBuscaInvitacion, datos, metodo, metodoFail, accionService);
}

function servicioPOSTGetTiendasInvitacion(datos, metodo, metodoFail, accionService) {
    console.log("servicioPOSTGetTiendasInvitacion ...");
    servicioGeneral(urlConsultaTiendasRed, datos, metodo, metodoFail, accionService);
}

function servicioPOSTTransferenciaSaldosRed(datos, metodo, metodoFail, accionService) {
    console.log("servicioPOSTTransferenciaSaldosRed ...");
    servicioGeneral(urlTransferenciaSaldosRed, datos, metodo, metodoFail, accionService);
}

function servicioPOSTEditRegistro(datos, metodo, metodoFail, accionService) {
    console.log("servicioPOSTEditPassword ...");
    servicioGeneralEntryPoint(urlEditarRegistro, datos, metodo, metodoFail, accionService);
}

function servicioPOSTDescargaCatalogos(datos, metodo, metodoFail, accionService) {
    console.log("servicioPOSTDescargaCatalogos ...");
    servicioGeneral(urlDescargaCatalogos, datos, metodo, metodoFail, accionService);
}

function servicioPOSTTokenMonedero(datos, metodo, metodoFail, accionService) {
    console.log("servicioPOSTGetTokenMonedero ...");
    servicioGeneralEntryPoint(urlGetTokenMonedero, datos, metodo, metodoFail, accionService);
}

function servicioPOSTBajaTarjeta(datos, metodo, metodoFail, accionService) {
    console.log("serivioBajaTarjeta ...");
    servicioGeneralEntryPoint(urlBajaTarjeta, datos, metodo, metodoFail, accionService);
}

function servicioPOSTAddCard(datos, metodo, metodoFail, accionService){
  console.log("servicioPOSTAddCard ...");
  servicioGeneralEntryPoint(urlAddCard, datos, metodo, metodoFail, accionService);
}

function servicioPOSTGetStats(datos, metodo, metodoFail, accionService){
  console.log("servicioPOSTGetStats ...");
  servicioGeneral(urlGetStats, datos, metodo, metodoFail, accionService);
}

function servicioPOSTConsultaSaldos(datos, metodo, metodoFail, accionService,timeout = 0){
  console.log("servicioPOSTConsultaSaldos ...");
  servicioGeneral(urlConsultaSaldos, datos, metodo, metodoFail, accionService,timeout);
}

function servicioPOSTConsultaMovimientosME(datos, metodo, metodoFail, accionService,timeout = 0){
    console.log("servicioPOSTConsultaMovimientosME ...");
    servicioGeneral(urlConsultaMovimientosME, datos, metodo, metodoFail, accionService,timeout);
}

function servicioPOSTGetExistenciasServer(datos, metodo, metodoFail, accionService) {
    console.log("servicioPOSTGetExistenciasServer ...");
    servicioGeneral(urlGetExistenciasServer, datos, metodo, metodoFail, accionService);
}

function servicioPOSTBillPocket(datos, metodo, metodoFail, accionService) {
    console.log("servicioPOSTBillPocket ...");
    servicioGeneral(urlBillPocket, datos, metodo, metodoFail, accionService);
}

function servicioPOSTVentaTE(datos, metodo, metodoFail, accionService) {
    console.log("servicioPOSTVentaTE ...");
    servicioGeneral(urlVentaTE, datos, metodo, metodoFail, accionService, 35000);
}

/*
 *	Función para código de invitación
 */
//Obtiene el código de invitación Recibido
function getShareCode(ipLocal, celular, functionAnswer, functionError=function(){}) {
    $.ajax({
        url: urlShareApp + "?local_ip="+ipLocal+"&app=EyPagoPOS"+"&celular="+celular,
        type: 'POST',
        beforeSend: function(xhr, settings) {
            console.log("enviando invitación");
        }
    }).always(function(xhr, status) {
        console.log("Terminado, invitación");
    }).fail(function(xhr, status, error) {
        console.log("Error internet invitación");
		functionError();
    }).done(function(data, status, xhr) {
        console.log("resp invitación ", data);
        functionAnswer(data);
    });
}
//Invitado Registrado
function invitedRegistered(ipLocal,tienda) {
    $.ajax({
        url: urlInvitedRegistered + "?local_ip="+ipLocal+"&app=EyPagoPOS&idTienda="+tienda,
        type: 'POST',
        beforeSend: function(xhr, settings) {
            console.log("enviando invitedRegistered");
        }
    }).always(function(xhr, status) {
        console.log("Terminado, invitedRegistered");
    }).fail(function(xhr, status, error) {
        console.log("Error internet invitedRegistered");
		functionError();
    }).done(function(data, status, xhr) {
        console.log("resp invitedRegistered  ", data);
    });
}

function servicioPOSTRecargaTA(datos, metodo, metodoFail, accionService,timeout = 0){
  console.log("servicioPOSTRecargaTA ...");
  $.ajax({
      url: urlRecargaTA,
      timeout:timeout,
      method: "POST",
      type: 'POST',
      data: datos,
      dataType: "JSON",
      crossDomain: true,
      beforeSend: function(xhr, settings) {
          xhr.setRequestHeader("Content-Type", "application/json");
          xhr.setRequestHeader("Accept", "application/json");
          console.log("loading Servicio Web ....");
      }
  }).always(function(xhr, status) {
      console.log("Terminado, Servicio Web ....");
  }).fail(function(xhr, status, error) {
      sendAnalyticEvent('Consumo de Servicio', accionService, "error por internet");
      metodoFail("","");
  }).done(function(data, status, xhr) {
      console.log(data);
      console.log(status);
      console.log(xhr);
      if (data != null && data != "") {
          console.log("data: " + data);
          try {
              metodo(data);
          } catch (err) {
              console.log("Exception al ejecutar el método: " + err);
              sendAnalyticEvent('Consumo de Servicio', accionService, "error en la respuesta del servicio");
              metodoFail("","");
          }
      } else {
          console.log("El objeto data es nulo.");
          sendAnalyticEvent('Consumo de Servicio', accionService, "error null en la respuesta del servidor");
          if (metodoFail)
              metodoFail("","");
      }
  });
}

function servicioGeneral(peticion, datos, metodo, metodoFail, accionService,timeout = 0) {
    // setRequestHeader('Accept','application/json; charset=utf-8');
    $.ajax({
        url: peticion,
        timeout:timeout,
        method: "POST",
        type: 'POST',
        data: datos,
        dataType: "JSON",
        crossDomain: true,
        beforeSend: function(xhr, settings) {
            xhr.setRequestHeader("Content-Type", "application/json");
            xhr.setRequestHeader("Accept", "application/json");
            console.log("loading Servicio Web ....");
        }
    }).always(function(xhr, status) {
        console.log("Terminado, Servicio Web ....");
    }).fail(function(xhr, status, error) {
        sendAnalyticEvent('Consumo de Servicio', accionService, "error por internet");
        if (metodoFail)
            metodoFail('<strong>¡Error!</strong> Verifique su conexión a internet e intente nuevamente.');
    }).done(function(data, status, xhr) {
        console.log(data);
        console.log(status);
        console.log(xhr);
        if (data != null && data != "") {
            try {
                metodo(data);
            } catch (err) {
                sendAnalyticEvent('Consumo de Servicio', accionService, "error en la respuesta del servicio");
                if (metodoFail)
                    metodoFail('<strong>¡Error!</strong> La respuesta del servidor genero un error, intente nuevamente.');
            }
        } else {
            sendAnalyticEvent('Consumo de Servicio', accionService, "error null en la respuesta del servidor");
            if (metodoFail)
                metodoFail('<strong>¡Error en la conexión del servidor!</strong> Verifique su conexión a internet e intente nuevamente.');
        }
    });
}

function servicioGeneralEntryPoint(accion, datos, metodo, metodoFail,timeout = 0){
    // setRequestHeader('Accept','application/json; charset=utf-8');
    var urlaccion = "";

    if(accion == "afiliacionSap"){
        urlaccion = urlAfiliacionSap;
    }

    $.ajax({
        url: accion,
        method: "POST",
        type: 'POST',
        timeout:timeout,
        data: "request="+datos,
        crossDomain: true,
        beforeSend: function(xhr, settings) {
            console.log("loading Servicio Web ....");
        }
    }).always(function(xhr, status) {
        console.log("Terminado, Servicio Web ....");
    }).fail(function(xhr, status, error) {
        //sendAnalyticEvent('Consumo de Servicio', urlaccion, "error por internet");
        if (metodoFail)
            metodoFail('<strong>¡Error!</strong> Verifique su conexión a internet e intente nuevamente.');
    }).done(function(data, status, xhr) {
        console.log(data);
        console.log(status);
        console.log(xhr);
        if (data != null && data != "") {
            try {
                var x2js = new X2JS();
                var objService = JSON.parse(x2js.xml_str2json(new XMLSerializer().serializeToString(data)).response);
                metodo(objService);
            } catch (err) {
          //      sendAnalyticEvent('Consumo de Servicio', urlaccion, "error en la respuesta del servicio");
                if (metodoFail)
                    metodoFail('<strong>¡Error!</strong> La respuesta del servidor genero un error, intente nuevamente.');
            }
        } else {
            //sendAnalyticEvent('Consumo de Servicio', urlaccion, "error null en la respuesta del servidor");
            if (metodoFail)
                metodoFail('<strong>¡Error en la conexión del servidor!</strong> Verifique su conexión a internet e intente nuevamente.');
        }
    });
}

function servicioPOSTGeneral(accion, datos, metodo, metodoFail) {
    // setRequestHeader('Accept','application/json; charset=utf-8');
    var urlaccion = "";
    if(accion == "afiliacionSap"){
        urlaccion = urlAfiliacionSap;
    }

    $.ajax({
        url: urlaccion,
        method: "POST",
        type: 'POST',
        data: datos,
        dataType: "JSON",
        crossDomain: true,
        beforeSend: function(xhr, settings) {
            xhr.setRequestHeader("Content-Type", "application/json");
            xhr.setRequestHeader("Accept", "application/json");
            console.log("loading Servicio Web ....");
        }
    }).always(function(xhr, status) {
        console.log("Terminado, Servicio Web ....");
    }).fail(function(xhr, status, error) {
        sendAnalyticEvent('Consumo de Servicio', urlaccion, "error por internet");
        if (metodoFail)
            metodoFail('<strong>¡Error!</strong> Verifique su conexión a internet e intente nuevamente.');
    }).done(function(data, status, xhr) {
        console.log(data);
        console.log(status);
        console.log(xhr);
        if (data != null && data != "") {
            try {
                metodo(data);
            } catch (err) {
                sendAnalyticEvent('Consumo de Servicio', urlaccion, "error en la respuesta del servicio");
                if (metodoFail)
                    metodoFail('<strong>¡Error!</strong> La respuesta del servidor genero un error, intente nuevamente.');
            }
        } else {
            sendAnalyticEvent('Consumo de Servicio', urlaccion, "error null en la respuesta del servidor");
            if (metodoFail)
                metodoFail('<strong>¡Error en la conexión del servidor!</strong> Verifique su conexión a internet e intente nuevamente.');
        }
    });
}

function servicioPOSTTelepeajes(datos, metodo, metodoFail,timeout = 0){
  console.log("servicioPOSTTelepeajes ...");
  $.ajax({
      url: urlTelepeajes,
      timeout:timeout,
      method: "POST",
      type: 'POST',
      data: datos,
      dataType: "JSON",
      crossDomain: true,
      beforeSend: function(xhr, settings) {
          xhr.setRequestHeader("Content-Type", "application/json");
          xhr.setRequestHeader("Accept", "application/json");
          console.log("loading Servicio Web ....");
      }
  }).always(function(xhr, status) {
      console.log("Terminado, Servicio Web ....");
  }).fail(function(xhr, status, error) {
      metodoFail("");
  }).done(function(data, status, xhr) {
      console.log(data);
      console.log(status);
      console.log(xhr);
      if (data != null && data != "") {
          console.log("data: " + data);
          try {
              metodo(data);
          } catch (err) {
              console.log("Exception al ejecutar el método: " + err);
              metodoFail("");
          }
      } else {
          console.log("El objeto data es nulo.");
          if (metodoFail)
              metodoFail("");
      }
  });
}

/* Pago de Servicios */
function servicioPOSTRecargaPS(datos, metodo, metodoFail, timeout = 0){
  console.log("servicioPOSTRecargaPS ...");
  $.ajax({
      url: urlRecargaPS,
      timeout:timeout,
      method: "POST",
      type: 'POST',
      data: datos,
      dataType: "JSON",
      crossDomain: true,
      beforeSend: function(xhr, settings) {
          xhr.setRequestHeader("Content-Type", "application/json");
          xhr.setRequestHeader("Accept", "application/json");
          console.log("loading Servicio Web ....");
      }
  }).always(function(xhr, status) {
      console.log("Terminado, Servicio Web ....");
  }).fail(function(xhr, status, error) {
      metodoFail("","");
  }).done(function(data, status, xhr) {
      console.log(data);
      console.log(status);
      console.log(xhr);
      if (data != null && data != "") {
          console.log("data: " + data);
          try {
              metodo(data);
          } catch (err) {
              console.log("Exception al ejecutar el método: " + err);
              metodoFail("","");
          }
      } else {
          console.log("El objeto data es nulo.");
          if (metodoFail)
              metodoFail("","");
      }
  });
}

/** Obtener codigo de invitación */
//Obtiene el código de invitación para compartir
function getMyShareCode(datos,functionAnswer, functionError=function(){}) {
    $.ajax({
        url: urlGetCodeToShare,
        type: 'POST',
        data: "request="+datos,
        method: "POST",
        beforeSend: function(xhr, settings) {
        //   xhr.setRequestHeader("Content-Type", "application/json");
        //   xhr.setRequestHeader("Accept", "application/json");
          console.log("enviando invitación");
        }
    }).always(function(xhr, status) {
        console.log("Terminado, invitación");
    }).fail(function(xhr, status, error) {
        console.log("Error internet invitación");
		functionError();
    }).done(function(data, status, xhr) {
        console.log("resp invitación ", data);
        var x2js = new X2JS();
        var objService = JSON.parse(x2js.xml_str2json(new XMLSerializer().serializeToString(data)).response);
        functionAnswer(objService);
    });
}

//Generate IdTransaction
function generateIdTransaction(idUsuarioMovil) {
    var idUsuario = "";
    if (idUsuarioMovil)
        idUsuario = idUsuarioMovil;
    var date = new Date();
    var nTime = date.getTime();
    var IdTransancion = idAppMovil + idUsuario + nTime + "-" + (parseInt(Math.random() * 10000000000));
    return IdTransancion;
}

function servicioSOAP(peticion, metodo) {
    $.ajax({
        url: peticion,
        method: "POST",
        crossDomain: true,
        dataType: "xml",
        cache: false,
        processData: false,
        beforeSend: function(xhr, settings) {
            $("body").addClass("loading");
        }
    }).always(function(xhr, status) {
        $("body").removeClass("loading");
    }).fail(function(xhr, status, error) {
        ejecAlertModal("Error", "Error desconocido" + JSON.stringify(xhr));
    }).done(function(data, status, xhr) {
        ejecAlertModal("Ok", "XHR" + JSON.stringify(xhr));
    });
}

function getTextoDeXml(objeto, tag) {
    var texto = objeto.getElementsByTagName(tag);
    return texto[0].textContent;
}

///////////
//ALERTAS
///////////
function ejecAlertModal(titulo, contenido) {
    $('#alertModalLabel').html(titulo);
    $('#alertModalContent').html(contenido);
    $('#alertModal').modal('show');
}

/*
 * Función para obtener el número del celular
 */
function getPhoneNumber(functionChange) {
    try {
        window.plugins.sim.getSimInfo(function(infoPhone) {
            console.log(infoPhone);
            functionChange(infoPhone.phoneNumber);
        }, function(error) {
            functionChange("");
        });
    } catch (err) {
        functionChange("");
    }
}
/**
 *	Enviar geolocalización por 10 min
 **/
var numberSendGeolocation = 0;

function geolocationStart() {
    console.log("geolocationStart() numberSendGeolocation:", numberSendGeolocation);
    numberSendGeolocation++;
    if (numberSendGeolocation < 10) {
        getPhoneNumber(function(nCelular) {
            var onSuccess = function(position) {
                var sendText = "idTienda: " + idTienda +
                    ", MacAddress: " + infoService.macAddress +
                    ", idUsuarioOrigen: " + infoService.idUsuarioOrigen +
                    ", model: " + device.model +
                    ", celular: " + nCelular +
                    ', Latitude: ' + position.coords.latitude +
                    ', Longitude: ' + position.coords.longitude +
                    ', Altitude: ' + position.coords.altitude +
                    ', Accuracy: ' + position.coords.accuracy +
                    ', Altitude Accuracy: ' + position.coords.altitudeAccuracy +
                    ', Heading: ' + position.coords.heading +
                    ', Speed: ' + position.coords.speed +
                    ', Timestamp: ' + position.timestamp;
                sendAnalyticEvent('Localizando Token ', ambienteDevices, sendText);
                console.log(sendText);
                setTimeout(function() {
                    geolocationStart();
                }, 60000);
            };

            // onError Callback receives a PositionError object
            //
            function onError(error) {
                var sendText = "idTienda: " + idTienda +
                    ", MacAddress: " + infoService.macAddress +
                    ", idUsuarioOrigen: " + infoService.idUsuarioOrigen +
                    ", model: " + device.model +
                    ', error geolocation' + JSON.stringify(error);
                sendAnalyticEvent('Localizando Token ', ambienteDevices, sendText);
                console.log(sendText);
                numberSendGeolocation = 0;
            };
            navigator.geolocation.getCurrentPosition(onSuccess, onError);
        });
    } else {
        numberSendGeolocation = 0;
    }
}

// Changes XML to JSON
function xmlToJson(xml) {

    // Create the return object
    var obj = {};

    if (xml.nodeType == 1) { // element
        // do attributes
        if (xml.attributes.length > 0) {
            obj["@attributes"] = {};
            for (var j = 0; j < xml.attributes.length; j++) {
                var attribute = xml.attributes.item(j);
                obj["@attributes"][attribute.nodeName] = attribute.nodeValue;
            }
        }
    } else if (xml.nodeType == 3) { // text
        obj = xml.nodeValue;
    }

    // do children
    if (xml.hasChildNodes()) {
        for (var i = 0; i < xml.childNodes.length; i++) {
            var item = xml.childNodes.item(i);
            var nodeName = item.nodeName;
            if (typeof(obj[nodeName]) == "undefined") {
                obj[nodeName] = xmlToJson(item);
            } else {
                if (typeof(obj[nodeName].push) == "undefined") {
                    var old = obj[nodeName];
                    obj[nodeName] = [];
                    obj[nodeName].push(old);
                }
                obj[nodeName].push(xmlToJson(item));
            }
        }
    }
    return obj;
};

String.prototype.replaceAll = function(search, replacement) {
    var target = this;
    return target.replace(new RegExp(search, 'g'), replacement);
};
