/**
 * Created by manuelantoniocervantesaguirre on 19/10/16.
 */

function sendRequest(transaccion){
    var entryPoint = 'http://xml.netbeans.org/schema/entryProductos';
    var contentRequest = {};
        contentRequest.transaccion = transaccion;
        contentRequest['@xmlns'] =  entryPoint;
    var request = {};
        request.request = contentRequest;
    var jsonObject = JSON.stringify(request);

    return jsonObject;

}

function makeTransaction(cont) {
    var transactionObject = {};
        transactionObject.userMovil = parseInt(infoService.idTienda);
        transactionObject.idDisp = infoService.macAddress;
        transactionObject.idUsuarioOrigen = parseInt(infoService.idUsuarioOrigen);
        transactionObject.cont = cont;
        transactionObject.type = 'ADP';
        transactionObject.cifrado = true;

    var jsonTransactionObject =  JSON.stringify(transactionObject);

    return jsonTransactionObject;
}


