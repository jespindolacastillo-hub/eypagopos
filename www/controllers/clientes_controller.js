app.controller('clientesController', function($scope, $parse, $location, $rootScope, $log){//, $cordovaFileTransfer

    //$rootScope.direccion = $location.path();
    $rootScope.direccion = "/clientes";
    //$rootScope.$apply();

    $scope.TAG_CLIENT_CONTROLLER = "clientes_controller";
    $scope.TB_CLIENT = "tb_clientes";
    $scope.TB_TELEFONO_CLIENT = "tb_telefono_cliente";
    $scope.TB_PAYMENT = "tb_abonos";
    $scope.TB_PAYMENT_PROMISE = "tb_promesa_pago";
    $scope.TB_SALIDAS_DETALLE_VENTAS_VM = "tb_salidas_detalle_ventas_vm";
    $scope.objectClient = [];
    $scope.objectClient.sexo = 1;
    $scope.objectsaveEditClient = [];
    $scope.objectDeleteClient = [];
    $scope.editClientIndex = "";
    $scope.objectClientIndex = "";
    $scope.objClientPayment = [];
    $scope.objUpdateStatusClient = [];
    $scope.totalClients = 0;
    $scope.totalDeuda = 0;
    $scope.listOrder = "asc";
    $scope.tempOrder = "";
    $scope.showNavTittle = 1;
    $scope.busquedaClientes = "";

    $rootScope.seleccionarClientes = function(){
        dbSql.makeInDB("SELECT * FROM tb_clientes;",null,function(){$scope.getClientsFromDb("nombre","")});
    };

    /*document.addEventListener("deviceready", function(){
        dev_height = window.innerHeight;
        $("#conc").height(dev_height-$(".dinamicNavBar2").height()-$(".container-fluid").height()-10);
    }, false);*/

    /*
    * TODO: Consultar clientes
    */
    $scope.getClientsFromDb = function(order, searchText) {
        $scope.clientsFromDB = [];
        $scope.totalDeuda = 0;
        $scope.totalClients = 0;

        if (dbSql != null) {
            $( ".download_text" ).html( "Espere un momento por favor..." );
            $('#modalLoading').modal('show');
            var queryActualizarFechaPromesaSuccess = function(tx, rs){

                var queryActualizarFechaPromesaSuccess2 = function(){
                    var orderBy = "nombre";
                    if (typeof order!="undefined" && order != undefined && order != null && order != "") {
                        orderBy = order;
                    }

                    $scope.tempOrder = orderBy;
                    /*var query = "SELECT c.*, (select count(pct.estatus) from tb_promesa_pago as pct where pct.idCliente=c.idCliente) as countTotal, "
                    + "(select count(pci.estatus) from tb_promesa_pago as pci where pci.idCliente=c.idCliente AND pci.estatus='1') as countCumplidas, "
                    + "((select ifnull(sum(pp.monto), 0) from tb_promesa_pago as pp where pp.idCliente=c.idCliente) - (select ifnull(sum(a.monto),0) from tb_abonos as a where a.idCliente = c.idCliente)) as debe FROM tb_clientes as c order by "+ orderBy+ " "+ $scope.listOrder  +";";*/
                    var query = "SELECT c.*, (select count(pct.estatus) from tb_promesa_pago as pct where pct.idCliente=c.idCliente) as countTotal, "
                    + "(select count(pci.estatus) from tb_promesa_pago as pci where pci.idCliente=c.idCliente AND pci.estatus='1') as countCumplidas, "
                    + "c.total as debe FROM tb_clientes as c order by "+ orderBy+ " "+ $scope.listOrder  +";";

                    if (typeof searchText!="undefined" && searchText != null && searchText != undefined && searchText != '') {
                        /*query = "SELECT c.*, (select count(pct.estatus) from tb_promesa_pago as pct where pct.idCliente=c.idCliente) as countTotal, "
                        + "(select count(pci.estatus) from tb_promesa_pago as pci where pci.idCliente=c.idCliente AND pci.estatus='1') as countCumplidas, "
                        + "((select ifnull(sum(pp.monto), 0) from tb_promesa_pago as pp where pp.idCliente=c.idCliente) - (select ifnull(sum(a.monto),0) from tb_abonos as a where a.idCliente = c.idCliente)) as debe FROM tb_clientes as c WHERE c.nombre like '%"+searchText+"%' order by "+ orderBy+ " "+ $scope.listOrder  +";";*/
                        query = "SELECT c.*, (select count(pct.estatus) from tb_promesa_pago as pct where pct.idCliente=c.idCliente) as countTotal, "
                        + "(select count(pci.estatus) from tb_promesa_pago as pci where pci.idCliente=c.idCliente AND pci.estatus='1') as countCumplidas, "
                        + "c.total as debe FROM tb_clientes as c WHERE c.nombre like '%"+searchText+"%' order by "+ orderBy+ " "+ $scope.listOrder  +";";
                    }

            var queryClientsSuccess = function(tx, rs) {
                for (var index = 0; index < rs.rows.length; index++) {
                    var a = rs.rows.item(index).countCumplidas;
                    var b = 100;
                    var c = rs.rows.item(index).countTotal;
                    var result = 0;
                    if (a > 0 && c > 0) {
                        result = (a*b)/c ;
                    }

                    var auxCliente=angular.copy(rs.rows.item(index));
                    if(typeof auxCliente.nombre=="undefined"||auxCliente.nombre==""){
                        auxCliente.nombre=auxCliente.alias;
                    }
                    if(typeof auxCliente.apPaterno=="undefined"||auxCliente.apPaterno=="undefined"){
                        auxCliente.apPaterno="";
                    }
                    $scope.clientsFromDB.push(auxCliente);

                    //$scope.clientsFromDB.push(rs.rows.item(index));
                    if ($scope.clientsFromDB[index].total != null && $scope.clientsFromDB[index].total != '' && $scope.clientsFromDB[index].total != undefined) {
                        $scope.clientsFromDB[index].total = $scope.clientsFromDB[index].total;
                    } else {
                        $scope.clientsFromDB[index].total = 0;
                    }
                    $scope.clientsFromDB[index].estrellas = result;
                    $scope.totalDeuda = $scope.totalDeuda + rs.rows.item(index).debe;
                }

                        $scope.totalClients = $scope.clientsFromDB.length;

                        if (!$scope.$$phase) {
                            $scope.$apply();
                        }

                        $('#modalLoading').modal('hide');
                    };

                    dbSql.makeInDB(query, [], queryClientsSuccess);
                };

                var idFP = "";
                var fPArray = rs.rows;
                for (var i = 0; i < rs.rows.length; i++) {
                    idFP += "'"+(rs.rows.item(i).idpago) + "',";
                    var fechaPromesaFirebase = fPArray[i];
                    fechaPromesaFirebase.estatus = 3;
                    $rootScope.subirDatos(fechaPromesaFirebase, "promesasPago", rs.rows.item(i).idpago);
                }
                idFP += "'-1'";
                if(idFP == "'-1'"){
                    queryActualizarFechaPromesaSuccess2();
                }
                else{
                    dbSql.makeInDB("update tb_promesa_pago set estatus = 3 where idpago in("+idFP+");", [], queryActualizarFechaPromesaSuccess2);
                }
            }
            var fechaHoy = new Date();
            var fechaHoyAux = $scope.formatPaymenysDate(fechaHoy, "yyyy-mm-dd");
            dbSql.makeInDB("select * from tb_promesa_pago where fechaPromesa < date('"+fechaHoyAux+"') and estatus = 0;", [], queryActualizarFechaPromesaSuccess);

        } else {
            console.log($scope.TAG_CLIENT_CONTROLLER, "getClientsFromDb|dbSql null");
        }
    };

    /*
    *TODO: Ordenar lista
    */
    $scope.orderList = function() {
        if ($scope.listOrder == "asc") {
            $scope.listOrder = "desc";
        } else if ($scope.listOrder == "desc") {
            $scope.listOrder = "asc";
        }
        $scope.getClientsFromDb($scope.tempOrder);
    }

    /*
    * TODO: Insertar cliente
    */
    $scope.insertNewClient = function() {

        if (dbSql != null) {
            $scope.objectClient.idCliente = $scope.nextClientId;
            $scope.objectClient.telefonoUnoTemp = ""+$scope.objectClient.telefonoUno;
            if ($scope.objectClient.fecha_nacimiento != "" && $scope.objectClient.fecha_nacimiento != undefined) {
                var fechaNac = $scope.objectClient.fecha_nacimiento.split('/');
                $scope.objectClient.fecha_nacimiento = $scope.formatPaymenysDate(new Date(fechaNac[1] + '/' + fechaNac[0] + '/' + fechaNac[2]), "yyyy-mm-dd");
            }
            console.log($scope.TAG_CLIENT_CONTROLLER, $scope.objectClient);
            var isOk = $scope.validateClient($scope.objectClient);
            if (isOk == 0) {
                var objInsertClient = {
                    idCliente : $scope.objectClient.idCliente,
                    nombre : $scope.objectClient.nombre != "" ? $scope.objectClient.nombre : "",
                    apPaterno : $scope.objectClient.apPaterno != "" ? $scope.objectClient.apPaterno : "",
                    apMaterno : $scope.objectClient.apMaterno != "" ? $scope.objectClient.apMaterno != undefined ? $scope.objectClient.apMaterno : "" : "",
                    alias : $scope.objectClient.alias != "" ? $scope.objectClient.alias != undefined ? $scope.objectClient.alias : "" : "",
                    estatus : 1,
                    email : $scope.objectClient.email != "" ? $scope.objectClient.email != undefined ? $scope.objectClient.email : "" : "",
                    credito : $scope.objectClient.credito != "" ? $scope.objectClient.credito != undefined ? $scope.objectClient.credito : 0 : 0,
                    ultimoPago : "",
                    lealtad : 0,
                    idShopper : 0,
                    sexo : $scope.objectClient.sexo == 1 ? "Masculino" : "Femenino",
                    fechaAltaLealtad : "",
                    telefonoUno : $scope.objectClient.telefonoUno != "" ? ""+$scope.objectClient.telefonoUno+"": "",
                    fecha_nacimiento : $scope.objectClient.fecha_nacimiento != "" ? $scope.objectClient.fecha_nacimiento != undefined ? $scope.objectClient.fecha_nacimiento : "" : "",
                    direccion : $scope.objectClient.direccion != "" ? $scope.objectClient.direccion != undefined ? $scope.objectClient.direccion : "" : "",
                    total : 0
                };

                var insertSuccess = function() {

                     var clienteFB = {
                          alias: objInsertClient.alias,
                          ap_materno: objInsertClient.apMaterno,
                          ap_paterno: objInsertClient.apPaterno,
                          credito: objInsertClient.credito,
                          email: objInsertClient.email,
                          id_shopper: objInsertClient.idShopper,
                          lealtad: objInsertClient.lealtad == 1 ? true : false,
                          nombre: objInsertClient.nombre,
                          telefonoUno: objInsertClient.telefonoUno,
                          ultimoPago: objInsertClient.ultimoPago,
                          sexo: objInsertClient.sexo,
                          estatus:1, //1= activo,
                          fecha_alta_lealtad: objInsertClient.fechaAltaLealtad,
                          fecha_nacimiento : objInsertClient.fecha_nacimiento,
                          direccion : objInsertClient.direccion,
                          total : objInsertClient.total

                        };

                    $scope.objectClient = [];
                    $scope.hideModalNewClient();
                    $scope.exitoShow("Cliente agregado exitosamente");
                    $scope.getClientsFromDb("idCliente");
                    $rootScope.subirDatos(clienteFB, "clientes", objInsertClient.idCliente);

                };

                dbSql.insertRow($scope.TB_CLIENT, objInsertClient, insertSuccess);

            } else {
                $scope.showErrorMessage(isOk);
                $scope.objectClient.fecha_nacimiento = '';
            }

        } else {
            console.log($scope.TAG_CLIENT_CONTROLLER, "insertNewClient|dbSql null");
        }
    };

    $scope.validateClient =  function(objectClient) {
        if (objectClient.nombre == "" || objectClient.nombre == null || /^[a-zA-Z0-9-\u00E0-\u00FC]*$/.test(objectClient.nombre) == false) {
            return 1;
        }

        if (objectClient.apPaterno == "" || objectClient.apPaterno == null || /^[a-zA-Z0-9-\u00E0-\u00FC]*$/.test(objectClient.apPaterno) == false) {
            return 2;
        }

        if (/^[a-zA-Z0-9-\u00E0-\u00FC]*$/.test(objectClient.apMaterno) == false) {
            return 3;
        }

        if (/^[a-zA-Z ]*$/.test(objectClient.alias) == false) {
            return 4;
        }

        if (objectClient.email != "" && objectClient.email != null) {
            if (!validateEmail(objectClient.email)) {
                return 5;
            }
        }

        if (objectClient.telefonoUnoTemp == "" || objectClient.telefonoUnoTemp == null || /^[0-9- ]*$/.test(objectClient.telefonoUnoTemp) == false
            || objectClient.telefonoUnoTemp.length != 10) {
            return 6;
        }

        if (objectClient.credito != "" && objectClient.credito != null) {
            if (/^[0-9- ]*$/.test(objectClient.credito) == false) {
                return 7;
            }
        }

        return 0;
    };

    $scope.showErrorMessage = function(errorNumber) {
        switch(errorNumber) {
            case 1:
                $scope.warningMessage("Verifique el nombre del Cliente.");
                break;
            case 2:
                $scope.warningMessage("Verifique el apellido paterno del Cliente.");
                break;
            case 3:
                $scope.warningMessage("Verifique el apellido materno del Cliente.");
                break;
            case 4:
                $scope.warningMessage("Verifique el Alias del Cliente.");
                break;
            case 5:
                $scope.warningMessage("Verifique el correo del cliente.");
                break;
            case 6:
                $scope.warningMessage("Verifique el teléfono del cliente a 10 dígitos.");
                break;
            case 7:
                $scope.warningMessage("Verifique el crédito del Cliente.");
                break;
            case 8:
                $scope.warningMessage("Verifique el género del Cliente.");
                break;
            default:
                $scope.warningMessage("Verifique los datos a ingresar.");
                break;

        }
    };

    function validateEmail(email) {
        var re = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
        return re.test(email);
    }

    /*
    *TODO: Obtener consecutivo para cliente nuevo
    */
    $scope.getNextClientId = function() {
        $scope.nextClientId = "";
        if (dbSql != null) {
            var arrayData = [];
            var functionSuccess= function(tx, rs) {
                var maxId = "";
                for (var index = 0; index < rs.rows.length; index++) {
                    maxId = rs.rows.item(index);
                }


                if (typeof maxId.maxCliente != 'undefined' && maxId.maxCliente != null && maxId.maxCliente != "0") {
                    var result = maxId.maxCliente.split("-");
                    var suma = parseInt(result[1]) + 1;
                    var date = new Date();
                    var dateInMillis = date.getTime();
                    $scope.nextClientId = (dateInMillis+"-"+suma);


                } else {
                    var date = new Date();
                    var dateInMillis = date.getTime();
                    $scope.nextClientId = (dateInMillis+"-"+1);

                }

                if (!$scope.$$phase) {
                    $scope.$apply();
                }

            };

            dbSql.makeInDB('SELECT MAX(idCliente) as maxCliente FROM tb_clientes', arrayData, functionSuccess);

        } else {

        }
    };

    /*
    *TODO: Obtener consecutivo para Promesa Pago
    */
    $scope.getNextPromisePaymentId = function() {
        $scope.nextPromisePaymentId = "";
        if (dbSql != null) {
            var arrayData = [];
            var functionSuccess= function(tx, rs) {
                var maxId = "";
                for (var index = 0; index < rs.rows.length; index++) {
                    maxId = rs.rows.item(index);
                }



                if (typeof maxId.maxPago != 'undefined' && maxId.maxPago != null && maxId.maxPago != "0") {
                    var result = maxId.maxPago.split("-");
                    var suma = parseInt(result[1]) + 1;
                    var date = new Date();
                    var dateInMillis = date.getTime();
                    $scope.nextPromisePaymentId = (dateInMillis+"-"+suma);


                } else {
                    var date = new Date();
                    var dateInMillis = date.getTime();
                    $scope.nextPromisePaymentId = (dateInMillis+"-"+1);

                }

                if (!$scope.$$phase) {
                    $scope.$apply();
                }

            };

            dbSql.makeInDB('SELECT MAX(idpago) as maxPago FROM tb_promesa_pago', arrayData, functionSuccess);

        } else {
            console.log($scope.TAG_CLIENT_CONTROLLER, "getNextClientId|null");
        }
    };

    /*
    *TODO: Obtener consecutivo para Abonos
    */
    $scope.getNextPaymentId = function() {
        $scope.nextPaymentId = "";
        if (dbSql != null) {
            var arrayData = [];
            var functionSuccess= function(tx, rs) {
                var maxId = "";
                for (var index = 0; index < rs.rows.length; index++) {
                    maxId = rs.rows.item(index);
                }



                if (typeof maxId.maxPayment != 'undefined' && maxId.maxPayment != null && maxId.maxPayment != "0") {
                    var result = maxId.maxPayment.split("-");
                    var suma = parseInt(result[1]) + 1;
                    var date = new Date();
                    var dateInMillis = date.getTime();
                    $scope.nextPaymentId = (dateInMillis+"-"+suma);


                } else {
                    var date = new Date();
                    var dateInMillis = date.getTime();
                    $scope.nextPaymentId= (dateInMillis+"-"+1);
                }

                if (!$scope.$$phase) {
                    $scope.$apply();
                }

            };

            dbSql.makeInDB('SELECT MAX(idAbono) as maxPayment FROM tb_abonos', arrayData, functionSuccess);

        } else {
            console.log($scope.TAG_CLIENT_CONTROLLER, "getNextPaymentId|null");
        }
    };

    /*
    *TODO: Eliminar cliente
    */
    $scope.deleteClient = function() {
        if (dbSql != null) {
            $scope.searchDataPaymentCliente();
        } else {
            console.log($scope.TAG_CLIENT_CONTROLLER, "deleteCliente|dbsql null");
        }
    };

    /*
    * TODO:Busca los abonos del cliente a Eliminar
    */
    $scope.searchDataPaymentCliente = function() {
        $scope.dataPaymentClient = [];
        console.log($scope.TAG_CLIENT_CONTROLLER, $scope.objectDeleteClient);
        var arrayCondition = [$scope.objectDeleteClient.idCliente];
        var queryDataPaymentSuccess = function(tx, rs) {
            for (var index = 0; index < rs.rows.length; index++) {
                $scope.dataPaymentClient.push(rs.rows.item(index));
            }

            if (!$scope.$$phase) {
                $scope.$apply();
            }

            console.log($scope.TAG_CLIENT_CONTROLLER, $scope.dataPaymentClient);
            $scope.searchDataPromisePaymentCliente($scope.objectDeleteClient.idCliente);
        };

        //dbSql.makeInDB(query, [], queryDataPaymentSuccess);
        dbSql.selectRows("tb_abonos", ["*"], "idCliente=?", arrayCondition, queryDataPaymentSuccess);

    };

    /*
    * TODO:Busca las Promesas de pago del cliente a Eliminar
    */
    $scope.searchDataPromisePaymentCliente = function(paymentConditionClienteId) {
        $scope.dataPromisePaymentClient = [];
        var arrayCondition = [paymentConditionClienteId];
        var queryDataPromisePaymentSuccess = function(tx, rs) {
            for (var index = 0; index < rs.rows.length; index++) {
                $scope.dataPromisePaymentClient.push(rs.rows.item(index));
            }

            if (!$scope.$$phase) {
                $scope.$apply();
            }

            console.log($scope.TAG_CLIENT_CONTROLLER, $scope.dataPromisePaymentClient);
            $scope.deleteClienteAfterSerchData(paymentConditionClienteId);
        };

        //dbSql.makeInDB(query, [], queryDataPromisePaymentSuccess);
        dbSql.selectRows("tb_promesa_pago", ["*"], "idCliente=?", arrayCondition, queryDataPromisePaymentSuccess);
    };

    $scope.deleteClienteAfterSerchData = function(dataClienteId) {
        var arrayDeleteCondition=[dataClienteId];
        var deleteSuccess = function() {
            $scope.deleteClientPayments(dataClienteId);
            //$scope.getClientsFromDb("idCliente");
            $scope.hideModalDeleteClient();
            //$scope.hideModalEditClient();
            $scope.hideModalConfirmDeleteClient();
            $scope.exitoShow("El Cliente ha sido Eliminado.");
        };

        dbSql.deleteRow($scope.TB_CLIENT, "idCliente=?", arrayDeleteCondition, deleteSuccess);
    };

    /*
    *TODO: Eliminar abonos del cliente
    */
    $scope.deleteClientPayments = function(idDeleteClient) {
        if (dbSql != null) {

            var arrayDeleteCondition=[idDeleteClient];

            var deleteSuccess = function() {
                $scope.deleteClientPaymentPromise(idDeleteClient);
            };

            dbSql.deleteRow($scope.TB_PAYMENT, "idCliente=?", arrayDeleteCondition, deleteSuccess);

        } else{
            console.log($scope.TAG_CLIENT_CONTROLLER, "deleteCliente|dbsql null");
        }
    };

    /*
    *TODO: Eliminar promesas de pago del cliente
    */
    $scope.deleteClientPaymentPromise = function(idDeleteClient) {
        if (dbSql != null) {
            console.log($scope.TAG_CLIENT_CONTROLLER, "Se las promesas pago de cliente id " + idDeleteClient);

            var arrayDeleteCondition=[idDeleteClient];

            var deleteSuccess = function() {
                console.log($scope.TAG_CLIENT_CONTROLLER, "abonos eliminados borrado");
                $scope.getClientsFromDb("idCliente");
                $rootScope.eliminarDatos("clientes", idDeleteClient);
                if ($scope.dataPaymentClient) {
                    for (var index = 0; index < $scope.dataPaymentClient.length; index++) {
                        $rootScope.eliminarDatos("abonos", $scope.dataPaymentClient[index].idAbono);
                    }
                }
                if ($scope.dataPromisePaymentClient) {
                    for (var index = 0; index < $scope.dataPromisePaymentClient.length; index++) {
                        $rootScope.eliminarDatos("promesasPago", $scope.dataPromisePaymentClient[index].idpago);
                    }
                }
            };

            dbSql.deleteRow($scope.TB_PAYMENT_PROMISE, "idCliente=?", arrayDeleteCondition, deleteSuccess);

        } else{
            console.log($scope.TAG_CLIENT_CONTROLLER, "deleteCliente|dbsql null");
        }
    };

    /*
    * TODO: Editar cliente
    */
    $scope.editClient = function(index, isToEdit) {
        console.log($scope.TAG_CLIENT_CONTROLLER, "id de Cliente a "+ (isToEdit ? "Modificar: " : "Eliminar: ") + index);
        var clienteToEdit = $scope.clientsFromDB[index];
        console.log($scope.TAG_CLIENT_CONTROLLER, clienteToEdit);
        if (isToEdit) {
            $scope.showModalEditClient(clienteToEdit);
        } else {
            $scope.showModalDeleteClient(clienteToEdit);
        }
    };

    /*
    *TODO: Guardar Cliente Editado
    */
    $scope.saveEditClient = function() {
        if (dbSql != null) {
            $scope.objectsaveEditClient.telefonoUnoTemp = $scope.objectsaveEditClient.telefonoUno.toString();
            if ($scope.objectsaveEditClient.sexo == 'Femenino') {
                $scope.objectsaveEditClient.sexo = 2;
            } else if ($scope.objectsaveEditClient.sexo == 'Masculino') {
                $scope.objectsaveEditClient.sexo = 1;
            }
            if ($scope.objectsaveEditClient.fecha_nacimiento != null && $scope.objectsaveEditClient.fecha_nacimiento != "" && $scope.objectsaveEditClient.fecha_nacimiento != undefined) {
                var fechaNac = $scope.objectsaveEditClient.fecha_nacimiento.split('/');
                $scope.objectsaveEditClient.fecha_nacimiento = $scope.formatPaymenysDate(new Date(fechaNac[1] + '/' + fechaNac[0] + '/' + fechaNac[2]), "yyyy-mm-dd");
            } else {
                $scope.objectsaveEditClient.fecha_nacimiento = "";
            }

            if ($scope.objectsaveEditClient.fecha_nacimiento.includes("NaN")) {
                $scope.objectsaveEditClient.fecha_nacimiento = "";
            }

            console.log($scope.TAG_CLIENT_CONTROLLER, $scope.objectsaveEditClient);
            var isOk = $scope.validateClient($scope.objectsaveEditClient);
            if (isOk == 0) {
                var objEditClient = {
                    idCliente : $scope.objectsaveEditClient.idCliente,
                    nombre : $scope.objectsaveEditClient.nombre != "" ? $scope.objectsaveEditClient.nombre : "",
                    apPaterno : $scope.objectsaveEditClient.apPaterno != "" ? $scope.objectsaveEditClient.apPaterno : "",
                    apMaterno : $scope.objectsaveEditClient.apMaterno != "" ? $scope.objectsaveEditClient.apMaterno : "",
                    alias : $scope.objectsaveEditClient.alias != "" ? $scope.objectsaveEditClient.alias : "",
                    estatus : 1,
                    email : $scope.objectsaveEditClient.email != "" ? $scope.objectsaveEditClient.email : "",
                    credito : $scope.objectsaveEditClient.credito != "" ? $scope.objectsaveEditClient.credito != undefined ? $scope.objectsaveEditClient.credito : 0 : 0,
                    ultimoPago : "",
                    lealtad : 0,
                    idShopper : 0,
                    sexo : $scope.objectsaveEditClient.sexo == 1 ? "Masculino" : "Femenino",
                    fechaAltaLealtad : "",
                    telefonoUno : $scope.objectsaveEditClient.telefonoUno != "" ? ""+$scope.objectsaveEditClient.telefonoUno+"" : "",
                    fecha_nacimiento : $scope.objectsaveEditClient.fecha_nacimiento != "" ? $scope.objectsaveEditClient.fecha_nacimiento != undefined ? $scope.objectsaveEditClient.fecha_nacimiento : "" : "",
                    direccion : $scope.objectsaveEditClient.direccion != "" ? $scope.objectsaveEditClient.direccion != undefined ? $scope.objectsaveEditClient.direccion : "" : "",
                    total : $scope.objectsaveEditClient.total
                };

                var condition="idCliente=?";
                var arrayCondition=[objEditClient.idCliente];

                var updateClientSuccess = function() {
                    console.log($scope.TAG_CLIENT_CONTROLLER, "cliente actualizado correctamente");
                    $scope.exitoShow("Cliente actualizado correctamente.");
                    $scope.hideModalEditClient();

                    var clienteFB = {
                          alias: objEditClient.alias,
                          ap_materno: objEditClient.apMaterno,
                          ap_paterno: objEditClient.apPaterno,
                          credito: objEditClient.credito,
                          email: objEditClient.email,
                          id_shopper: objEditClient.idShopper,
                          lealtad: objEditClient.lealtad == 1 ? true : false,
                          nombre: objEditClient.nombre,
                          telefonoUno: objEditClient.telefonoUno,
                          ultimoPago: objEditClient.ultimoPago,
                          sexo: objEditClient.sexo,
                          estatus:objEditClient.estatus,
                          fecha_alta_lealtad: objEditClient.fechaAltaLealtad,
                          fecha_nacimiento: objEditClient.fecha_nacimiento,
                          direccion: objEditClient.direccion,
                          total: objEditClient.total
                    };

                    $rootScope.subirDatos(clienteFB, "clientes", objEditClient.idCliente,true);

                    $scope.objectClient = [];
                    $('.dropdown.open .dropdown-toggle').dropdown('toggle');
                    $scope.getClientsFromDb("idCliente");

                };

                dbSql.updateRows($scope.TB_CLIENT, objEditClient, condition, arrayCondition, updateClientSuccess);

            } else {
                $scope.showErrorMessage(isOk);
            }

        } else {
            console.log($scope.TAG_CLIENT_CONTROLLER, "editClient|dbsql null");
        }
    };

    $scope.openPaymentClientModal = function(index) {
        console.log($scope.TAG_CLIENT_CONTROLLER, "index de Cliente " + index);
        var objectClientPayment = $scope.clientsFromDB[index];
        console.log($scope.TAG_CLIENT_CONTROLLER, objectClientPayment);
        if (objectClientPayment.debe > 0) {
            $scope.showModalLiquidateCustomer(objectClientPayment, index);
        } else {
            $scope.warningMessage("El cliente no tiene Deudas.");
        }
    };


    /*
    * TODO: Insertar nueva promesa de pago.
    */
    $scope.insertarPayPromise = function() {
        if (dbSql != null) {
            $scope.objectClient.idCliente = $scope.nextClientId;
            console.log($scope.TAG_CLIENT_CONTROLLER, $scope.objectClient);
            var objInsertClient = {
                idPago : $scope.objectClient.idCliente,
                idCliente : $scope.objectClient.nombre,
                fechaCompra : $scope.objectClient.apPaterno,
                fechaPromesa : $scope.objectClient.apMaterno,
                monto : $scope.objectClient.alias,
                idVenta : 1,
                estatus : $scope.objectClient.email,
                montoTemp : 0
            };

            var insertSuccess = function() {
                console.log($scope.TAG_CLIENT_CONTROLLER, "cliente insertado correctamente");
                $scope.insertPhoneNumber($scope.objectClient.idCliente, $scope.objectClient.telefono);
                $scope.objectClient = [];
                objInsertClient = {};
            };

            dbSql.insertRow($scope.TB_CLIENT, objInsertClient, insertSuccess);

        } else {
            console.log($scope.TAG_CLIENT_CONTROLLER, "insertNewClient|dbSql null");
        }
    };

     $scope.validateNumber =  function(objectNumber) {
         if (objectNumber == "" || objectNumber == null || /^(?:\d*\.\d{1,2}|\d+)$/.test(objectNumber) == false) {
             return 1;
         }
         return 0;
     };

     /*
     *TODO: Actualizar total de cliente al Abonar
     */
     $scope.updateClientPayment = function(clientToUpload, discountPayment, parDeudatotal, index) {
          if (dbSql != null) {
              console.log($scope.TAG_CLIENT_CONTROLLER, "clientToUpload: " + clientToUpload);
              var updateQuery = "UPDATE tb_clientes set total=total-"+discountPayment+" WHERE idCliente='"+clientToUpload.idCliente+"'";

              var queryUpdatePaymnetClientsSuccess = function() {
                  clientToUpload.total = parDeudatotal-discountPayment;
                  console.log($scope.TAG_CLIENT_CONTROLLER, "upload client FB");
                  console.log($scope.TAG_CLIENT_CONTROLLER, clientToUpload.total);

                  var updateClienteFB = {
                        alias: clientToUpload.alias,
                        ap_materno: clientToUpload.apMaterno,
                        ap_paterno: clientToUpload.apPaterno,
                        credito: clientToUpload.credito,
                        email: clientToUpload.email,
                        id_shopper: clientToUpload.idShopper,
                        lealtad: clientToUpload.lealtad == 1 ? true : false,
                        nombre: clientToUpload.nombre,
                        telefonoUno: clientToUpload.telefonoUno,
                        ultimoPago: clientToUpload.ultimoPago,
                        sexo: clientToUpload.sexo,
                        estatus: clientToUpload.estatus,
                        fecha_alta_lealtad: clientToUpload.fechaAltaLealtad,
                        fecha_nacimiento : clientToUpload.fecha_nacimiento,
                        direccion : clientToUpload.direccion,
                        total : clientToUpload.total

                  };


                  $rootScope.subirDatos(updateClienteFB, "clientes", clientToUpload.idCliente,true);
                  $scope.getClientsFromDb("nombre");
              };

              dbSql.makeInDB(updateQuery, [], queryUpdatePaymnetClientsSuccess);

          } else {
              console.log($scope.TAG_CLIENT_CONTROLLER, "updateClientPayment|dbsql null");
          }
      };

    /*
    * Insertar Abono
    */
    $scope.insertNewPay = function(idClienteToPay, amountToPay, deudatotal, index) {

        if(!$rootScope.networkStatusConnection){
            toast("Verifique su conexión",2000);
            return;
        }

        var isValidnumber = $scope.validateNumber(amountToPay);
        if (isValidnumber == 1) {
            $scope.warningMessage("No es un número valido.");
        } else {
            if (amountToPay <= deudatotal) {
                if (dbSql != null) {
                    var clientToUpload = $scope.clientsFromDB[index];
                        console.log(clientToUpload);
                    if (amountToPay > 0) {
                        console.log($scope.TAG_CLIENT_CONTROLLER, "cliente para abonar: " + idClienteToPay);
                        console.log($scope.TAG_CLIENT_CONTROLLER, "monto para abonar: " + amountToPay);
                        console.log($scope.TAG_CLIENT_CONTROLLER, "nextPayment: " + $scope.nextPaymentId);

                        var date = new Date();
                        var day = date.getDate();
                        var month = ("0" +(date.getMonth()+1)).slice(-2);
                        var year = date.getFullYear();
                        var hours = date.getHours();
                        var minutes = date.getMinutes();
                        var seconds = date.getSeconds();

                        var time = year+"-"+month+"-"+day+" "+hours+":"+minutes+":"+seconds;

                        console.log($scope.TAG_CLIENT_CONTROLLER, "fecha: " + time);

                        var objInsertPaymenyClient = {
                            idAbono : $scope.nextPaymentId,
                            fecha : time,
                            monto : amountToPay,
                            idCajero : (infoService.usuarioCajero) ? "1" : "0",
                            idCliente : idClienteToPay
                        };

                        console.log($scope.TAG_CLIENT_CONTROLLER, "objInsertPaymenyClient: " + objInsertPaymenyClient);

                        var insertPaymentSuccess = function() {
                            $scope.updatePaymentPromise(idClienteToPay, amountToPay);

                            var abonoFB = {
                                fecha : objInsertPaymenyClient.fecha,
                                monto : parseFloat(objInsertPaymenyClient.monto).toFixed(2),
                                id_cajero : objInsertPaymenyClient.idCajero == "1" ? 1 : 0,
                                idCliente : objInsertPaymenyClient.idCliente
                            };

                            console.log($scope.TAG_CLIENT_CONTROLLER, "abono insertado correctamente");

                            //REGISTRO EN TRANSACCIONES
                            var abonoTransaccion={
                                tipo:1,//entrada
                                tipoTransaccion:2,//
                                tipoPago:1,//efectivo
                                idVenta:"-1",
                                idCajero:"-1",//
                                idUsuarioOrigen:infoService.idUsuarioOrigen,
                                idProd:"-1",
                                descripcion:"",
                                subCat:"-1",
                                fab:"-1",
                                monto:parseFloat(objInsertPaymenyClient.monto).toFixed(2)*1,
                                ganancia:0,
                                estado:0
                            };

                            abonoTransaccion.fecha = getFormatoFechaGuardar();

                            var newKey = firebase.database().ref("Tiendas/"+idTienda).child('transaccion').push().key;
                            firebase.database().ref("Tiendas/"+idTienda+"/transaccion/"+newKey).set(abonoTransaccion);
                            ///////////////////////////

                            $scope.hideModalLiquidateCustomer();
                            $scope.exitoShow("Se Abono correctamente");
                            // $scope.getClientsFromDb("idCliente");

                            imprimirAbono(clientToUpload,amountToPay,time);

                            abonoFB.monto = (abonoFB.monto*1);

                            $rootScope.subirDatos(abonoFB, "abonos", objInsertPaymenyClient.idAbono);

                            $scope.updateClientPayment(clientToUpload, amountToPay, deudatotal, index);

                            $scope.objClientPayment = [];
                            objInsertPaymenyClient = {};
                            amountToPay = 0;
                        };

                        dbSql.insertRow($scope.TB_PAYMENT, objInsertPaymenyClient, insertPaymentSuccess);

                    } else {
                        $scope.warningMessage("El Abono no es correcto.");
                    }
                } else {
                    console.log($scope.TAG_CLIENT_CONTROLLER, "insertNewPay|dbSql null");
                }
            } else {
                $scope.warningMessage("Al abono no puede ser mayor a la deuda.");
            }
        }
    };

    function getFormatoFechaGuardar(){
        var d=new Date();
        var t=d.getTime();
        var m=d.getMonth()+1;
        m = m < 10 ? "0" + m : m;
        var date=d.getDate() < 10 ? "0" + d.getDate() : d.getDate();
        return d.getFullYear()+"-"+m+"-"+date+" "+d.getHours()+":"+d.getMinutes()+":"+d.getSeconds();
    }

    /*
    IMPRIMIR ABONO
    */
    function imprimirAbono(clientToUpload,amountToPay,time){
        var arregloParaImprimir=[];
        var nombre=clientToUpload.nombre+" "+clientToUpload.apPaterno+" "+clientToUpload.apMaterno;
        var restan=clientToUpload.debe-amountToPay;
        arregloParaImprimir.push("Align_Right");
        arregloParaImprimir.push(time+"\n\n");
        arregloParaImprimir.push("Align_Left");
        arregloParaImprimir.push("Nombre:\t"+nombre+"\n");
        arregloParaImprimir.push("Tel.:\t"+clientToUpload.telefonoUno+"\n");
        arregloParaImprimir.push("Deuda:\t"+clientToUpload.debe+"\n");
        arregloParaImprimir.push("Abono:\t"+amountToPay+"\n");
        arregloParaImprimir.push("Restan:\t"+restan+"\n\n");
        arregloParaImprimir.push("Gracias por Abonar a su Cuenta\n");
        arregloParaImprimir.push("Gracias por su preferencia\n\n");        
        //PluginPuertosTPV.imprimir(arregloParaImprimir);
    }

    /*
    *TODO: Actualizar pago en promesa de pago
    */
    $scope.updatePaymentPromise = function(idClienteToPay, amountToPay) {
        $scope.paymentHistoryPromise = [];
        if (dbSql != null) {
            var amountToPayTemp = parseFloat(amountToPay);
            var arrayCondition = [idClienteToPay, '1'];
            var querySuccess = function(tx, rs) {
                for (var index = 0; index < rs.rows.length; index++) {
                    $scope.paymentHistoryPromise.push(rs.rows.item(index));
                }

                console.log($scope.TAG_CLIENT_CONTROLLER, "Historial de promesas de pago: " + $scope.paymentHistoryPromise);
                var date = new Date();
                date.setHours(0,0,0,0);
                var now = $scope.formatPaymenysDate(date, "yyyy-mm-dd hh:mm:ss");

                console.log($scope.TAG_CLIENT_CONTROLLER, "now: " + now);
                for (var indexP = 0; indexP < $scope.paymentHistoryPromise.length; indexP++) {

                    if ($scope.paymentHistoryPromise[indexP].estatus != 1) {

                        //var secondDate = firstDate.split("-");
                        //var promiseDate = $scope.formatPaymenysDate(new Date(splitDate[0], splitDate[1]-1, splitDate[2]), "yyyy-mm-dd hh:mm:ss");
                        var promiseDate = $scope.formatPaymenysDate(new Date($scope.paymentHistoryPromise[indexP].fechaPromesa), "yyyy-mm-dd hh:mm:ss");

                        console.log($scope.TAG_CLIENT_CONTROLLER, "promiseDate: " + promiseDate);
                        if (amountToPayTemp > 0) {
                            var statusPayment = 0;
                            if (promiseDate < now) {
                                //TODO: Cambiar a status de no coumplida, descontar a variable amountToPayTemp para el siguiente
                                console.log($scope.TAG_CLIENT_CONTROLLER, "fecha menor al día actual");
                                statusPayment = 3;

                                var resultMonto = ($scope.paymentHistoryPromise[indexP].montoTemp != null
                                        ? $scope.paymentHistoryPromise[indexP].montoTemp != undefined
                                        ? $scope.paymentHistoryPromise[indexP].montoTemp != ""
                                        ? $scope.paymentHistoryPromise[indexP].montoTemp :0 :0 :0);

                                if (resultMonto == $scope.paymentHistoryPromise[indexP].monto) {
                                    console.log($scope.TAG_CLIENT_CONTROLLER, "montoTemp == monto");
                                } else {
                                    if (resultMonto > 0) {
                                        if ((resultMonto + amountToPayTemp) >= $scope.paymentHistoryPromise[indexP].monto) {
                                            $scope.paymentHistoryPromise[indexP].montoTemp = $scope.paymentHistoryPromise[indexP].monto;
                                            amountToPayTemp = (resultMonto + amountToPayTemp) - $scope.paymentHistoryPromise[indexP].monto;

                                        } else {
                                            $scope.paymentHistoryPromise[indexP].montoTemp = (resultMonto + amountToPayTemp);
                                            amountToPayTemp = 0;

                                        }

                                    } else {
                                        if ($scope.paymentHistoryPromise[indexP].monto > amountToPayTemp) {
                                            $scope.paymentHistoryPromise[indexP].montoTemp = amountToPayTemp;
                                            amountToPayTemp = 0;
                                        } else {
                                            $scope.paymentHistoryPromise[indexP].montoTemp = $scope.paymentHistoryPromise[indexP].monto;
                                            amountToPayTemp = amountToPayTemp - $scope.paymentHistoryPromise[indexP].monto;
                                        }
                                    }
                                }

                            } else {
                                //TODO: Validar que abono, descontar a variable amountToPayTemp para el siguiente
                                console.log($scope.TAG_CLIENT_CONTROLLER, "fecha mayor o igual al día actual");

                                var resultMonto = ($scope.paymentHistoryPromise[indexP].montoTemp != null
                                        ? $scope.paymentHistoryPromise[indexP].montoTemp != undefined
                                        ? $scope.paymentHistoryPromise[indexP].montoTemp != ""
                                        ? $scope.paymentHistoryPromise[indexP].montoTemp :0 :0 :0);

                                 if (resultMonto == $scope.paymentHistoryPromise[indexP].monto) {
                                     console.log($scope.TAG_CLIENT_CONTROLLER, "montoTemp == monto");
                                 } else {
                                     if (resultMonto > 0) {
                                         if ((resultMonto + amountToPayTemp) >= $scope.paymentHistoryPromise[indexP].monto) {
                                             $scope.paymentHistoryPromise[indexP].montoTemp = $scope.paymentHistoryPromise[indexP].monto;
                                             amountToPayTemp = (resultMonto + amountToPayTemp) - $scope.paymentHistoryPromise[indexP].monto;
                                             statusPayment = 1;

                                         } else {
                                             $scope.paymentHistoryPromise[indexP].montoTemp = (resultMonto + amountToPayTemp);
                                             amountToPayTemp = 0;
                                             statusPayment = 2;
                                         }

                                     } else {
                                         if ($scope.paymentHistoryPromise[indexP].monto > amountToPayTemp) {
                                             $scope.paymentHistoryPromise[indexP].montoTemp = amountToPayTemp;
                                             amountToPayTemp = 0;
                                             statusPayment = 2;
                                         } else {
                                             $scope.paymentHistoryPromise[indexP].montoTemp = $scope.paymentHistoryPromise[indexP].monto;
                                             amountToPayTemp = amountToPayTemp - $scope.paymentHistoryPromise[indexP].monto;
                                             statusPayment = 1;
                                         }
                                     }
                                 }
                            }

                            $scope.updatePaymentPromiseStatus($scope.paymentHistoryPromise[indexP], statusPayment);
                        }
                    }
                }

                if (!$scope.$$phase) {
                    $scope.$apply();
                }

                console.log($scope.TAG_CLIENT_CONTROLLER, $scope.paymentHistoryPromise);
            };

            dbSql.selectRows("tb_promesa_pago", ["*"], "idCliente = ? AND estatus != ? order by fechaCompra asc", arrayCondition, querySuccess);

        } else {
            console.log($scope.TAG_CLIENT_CONTROLLER, "updatePaymentPromise|dbSql null");
        }
    };

    $scope.updatePaymentPromiseStatus = function(parUpdatePaymentPromise, parStatusPayment) {
        if (dbSql != null) {

            var objUpdatePayment = {
                estatus : parStatusPayment,
                montoTemp : parUpdatePaymentPromise.montoTemp
            };

            var condition="idpago=?";
            var arrayCondition=[parUpdatePaymentPromise.idpago];

            var updatePaymentPromiseSuccess = function() {
                console.log($scope.TAG_CLIENT_CONTROLLER, "se actualizo el estado de pago");
            };
			$rootScope.subirDatos(objUpdatePayment, "promesasPago", parUpdatePaymentPromise.idpago,true);
            dbSql.updateRows($scope.TB_PAYMENT_PROMISE, objUpdatePayment, condition, arrayCondition, updatePaymentPromiseSuccess);

        } else {
            console.log($scope.TAG_CLIENT_CONTROLLER, "updatePaymentPromiseStatus|dbsql null");
        }
    };

    //Método que formatea un objeto date, recibe el formato y el date, regresa un string
        $scope.formatPaymenysDate = function(date, format){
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
            var milisegundos;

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
                case "dd/mm/yyyy":{
                    fechaFormateada = dia + "/" + mes + "/" + anio;
                    break;
                }
            }

            return fechaFormateada;
        };

        $scope.formatPaymenysDateUTC = function(date, format){
            var fechaFormateada = "No se encontró formato";
            var anio = date.getUTCFullYear();
            var mes = date.getUTCMonth() + 1;
            if(mes<10){
                mes = "0" + mes;
            }
            var dia = date.getUTCDate();
            if(dia<10){
                dia = "0" + dia;
            }
            var hora = date.getUTCHours();
            if(hora<10){
                hora = "0" + hora;
            }
            var minutos = date.getUTCMinutes();
            if(minutos<10){
                minutos = "0" + minutos;
            }
            var segundos = date.getUTCSeconds();
            if(segundos<10){
                segundos = "0" + segundos;
            }
            var milisegundos;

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
                case "dd-mm-yyyy":{
	                fechaFormateada = dia + "-" + mes + "-" + anio;
	                break;
	            }
            }

            return fechaFormateada;
        };


    /*
    *TODO: Consulta Historial de Abonos;
    */
    $scope.getPaymentHistoryByClient = function(indexPaymentCliente) {
        var clientPayment = $scope.clientsFromDB[indexPaymentCliente];
        $scope.paymentHistory = [];
        if (dbSql != null) {
            arrayCondition=[clientPayment.idCliente];

            var querySuccess = function(tx, rs) {
                for (var index = 0; index < rs.rows.length; index++) {
                    $scope.paymentHistory.push(rs.rows.item(index));
                    var date = new Date($scope.paymentHistory[index].fecha);
                    $scope.paymentHistory[index].fecha = $scope.formatPaymenysDate(date, "yyyy-mm-dd");
                }

                if (!$scope.$$phase) {
                    $scope.$apply();
                }

                console.log($scope.TAG_CLIENT_CONTROLLER, $scope.paymentHistory);
            };

            dbSql.selectRows($scope.TB_PAYMENT, ["*"], "idCliente=?", arrayCondition, querySuccess);

        } else {
            console.log($scope.TAG_CLIENT_CONTROLLER, "getPaymentHistoryByClient|dbSql null");
        }
    };

    /*
    *TODO: Actualizar estado de cliente;
    */
    $scope.updateClientStatus = function(indexClientToUpdate) {
        if (dbSql != null) {
            var updateClientStatus = $scope.clientsFromDB[indexClientToUpdate];
            var objUpdateClient = {
                estatus : updateClientStatus.estatus
            };

            var condition="idCliente=?";
            var arrayCondition=[updateClientStatus.idCliente];

            var updateClientSuccess = function() {
                console.log($scope.TAG_CLIENT_CONTROLLER, "se actualizo el estado del cliente");
                $scope.objectClient = [];
                $scope.warningMessage("Se Actualizó el estatus del cliente.");
                $scope.getClientsFromDb("idCliente");

                var clienteStatusFB = {
                      alias: updateClientStatus.alias,
                      ap_materno: updateClientStatus.apMaterno,
                      ap_paterno: updateClientStatus.apPaterno,
                      credito: updateClientStatus.credito,
                      email: updateClientStatus.email,
                      id_shopper: updateClientStatus.idShopper,
                      lealtad: updateClientStatus.lealtad == 1 ? true : false,
                      nombre: updateClientStatus.nombre,
                      telefonoUno: updateClientStatus.telefonoUno,
                      ultimoPago: updateClientStatus.ultimoPago,
                      sexo: updateClientStatus.sexo,
                      estatus:updateClientStatus.estatus,
                      fecha_alta_lealtad: updateClientStatus.fechaAltaLealtad,
                      fecha_nacimiento: updateClientStatus.fecha_nacimiento,
                      direccion: updateClientStatus.fechaAltaLealtad,
                      total : updateClientStatus.total
                };

                $rootScope.subirDatos(clienteStatusFB, "clientes", updateClientStatus.idCliente,true);
            };

            dbSql.updateRows($scope.TB_CLIENT, objUpdateClient, condition, arrayCondition, updateClientSuccess);

        } else {
            console.log($scope.TAG_CLIENT_CONTROLLER, "editClient|dbsql null");
        }
    };

    /*
    *TODO: Consultar Cliente;
    */
    $scope.getSearchClient = function(clientData) {
        $scope.searchClients = [];
        if (dbSql != null) {
            arrayCondition=[clientData];

            var querySuccess = function(tx, rs) {
                for (var index = 0; index < rs.rows.length; index++) {
                    $scope.searchClients.push(rs.rows.item(index));
                }

                if (!$scope.$$phase) {
                    $scope.$apply();
                }

                console.log($scope.TAG_CLIENT_CONTROLLER, $scope.searchClients);
            };

            dbSql.selectRows($scope.TB_PAYMENT, ["*"], "nombre like '%?%' OR apPaterno like '%?%' OR apMaterno like '%?%'", arrayCondition, querySuccess);

        } else {
            console.log($scope.TAG_CLIENT_CONTROLLER, "getPaymentHistoryByClient|dbSql null");
        }
    };

    /*
    * TODO: Consultar promesa de pago por cliente
    */
    $scope.getPromisePaymentByClient = function(indexPaymentClient) {
        $scope.promisePaymentByClient = [];

        if (dbSql != null) {
            var promiseCliente = $scope.clientsFromDB[indexPaymentClient];
            arrayCondition=[promiseCliente.idCliente];

            var querySuccess = function(tx, rs) {
                for (var index = 0; index < rs.rows.length; index++) {
                    $scope.promisePaymentByClient.push(rs.rows.item(index));
                    var dateFechaCompra = new Date($scope.promisePaymentByClient[index].fechaCompra);
                    var dateFechaPromesa = new Date($scope.promisePaymentByClient[index].fechaPromesa);
                    $scope.promisePaymentByClient[index].fechaCompra = $scope.formatPaymenysDate(dateFechaCompra, "yyyy-mm-dd");
                    $scope.promisePaymentByClient[index].fechaPromesa = $scope.formatPaymenysDate(dateFechaPromesa, "yyyy-mm-dd");
                    if ($scope.promisePaymentByClient[index].montoTemp == $scope.promisePaymentByClient[index].monto && $scope.promisePaymentByClient[index].estatus == 3) {
                        $scope.promisePaymentByClient[index].estatus = 4;
                    }
                }

                if (!$scope.$$phase) {
                    $scope.$apply();
                }

                console.log($scope.TAG_CLIENT_CONTROLLER, $scope.promisePaymentByClient);

                //TODO: Consultar Historial de Abonos
                $scope.getPaymentHistoryByClient(indexPaymentClient);
            };

            dbSql.selectRows($scope.TB_PAYMENT_PROMISE, ["*"], "idCliente=?", arrayCondition, querySuccess);

        } else {
            console.log($scope.TAG_CLIENT_CONTROLLER, "getPromisePaymentByClient|dbSql null");
        }


        var banderaDetalle = true;
        if($scope.clientsFromDB[indexPaymentClient].verDetalle)
            banderaDetalle = false;
        else
            banderaDetalle = true;

        $.each($scope.clientsFromDB, function(index,value){
            value.verDetalle = false;
        });

        $scope.clientsFromDB[indexPaymentClient].verDetalle=banderaDetalle;
    };

    $scope.getUM = function(idUM) {
        var unidadMedida = "UM";
        switch(idUM) {
            case 1:
                unidadMedida = "LT";
            break;
            case 2:
                unidadMedida = "KG";
            break;
            case 3:
                unidadMedida = "PZA";
            break;
            case 4:
                unidadMedida = "ML";
            break;
            case 5:
                unidadMedida = "GR";
            break;
            case 6:
                unidadMedida = "PAQ";
            break;
            case 7:
                unidadMedida = "TB";
            break;
            case 8:
                unidadMedida = "MT";
            break;
            case 9:
                unidadMedida = "SB";
            break;
            case 10:
                unidadMedida = "CJA";
            break;
            case 11:
                unidadMedida = "RLL";
            break;
            case 12:
                unidadMedida = "OZ";
            break;
            case 13:
                unidadMedida = "HJ";
            break;
            case 14:
                unidadMedida = "FCO";
            break;
            case 15:
                unidadMedida = "BLT";
            break;
            case 16:
                unidadMedida = "BSA";
            break;
            case 17:
                unidadMedida = "BOT";
            break;
            case 18:
                unidadMedida = "BTE";
            break;
            case 19:
                unidadMedida = "TIR";
            break;
            case 20:
                unidadMedida = "TPK";
            break;
            case 21:
                unidadMedida = "LTA";
            break;
            case 22:
                unidadMedida = "BLI";
            break;
            case 23:
                unidadMedida = "CHA";
            break;
            case 24:
                unidadMedida = "EXH";
            break;
            case 25:
                unidadMedida = "GAR";
            break;
            case 26:
                unidadMedida = "SIX";
            break;
            case 27:
                unidadMedida = "JG";
            break;
            case 28:
                unidadMedida = "CL";
            break;
            case 29:
                unidadMedida = "VIT";
            break;
            case 30:
                unidadMedida = "EST";
            break;
            case 31:
                unidadMedida = "CM";
            break;
        }

        return unidadMedida;
    }

    /*
    * TODO: Consultar ticket por idVenta
    */
    $scope.getDetailTicketByIdVenta = function(idVenta) {
        console.log($scope.TAG_CLIENT_CONTROLLER, "idVenta: " + idVenta);
        $scope.detailTicketByIdVenta = [];

        if (dbSql != null) {
            arrayCondition = [""+idVenta];
            var querySuccess = function(tx, rs) {
                for (var index = 0; index < rs.rows.length; index++) {
                    $scope.detailTicketByIdVenta.push(rs.rows.item(index));
                    $scope.detailTicketByIdVenta[index].unidadMedidaGranel = "";
                    if($scope.detailTicketByIdVenta[index].idSalidaGranel != null
                        && $scope.detailTicketByIdVenta[index].idSalidaGranel != undefined
                        && $scope.detailTicketByIdVenta[index].idSalidaGranel != '') {
                            var salidaGranel = $scope.getUM($scope.detailTicketByIdVenta[index].idSalidaGranel);
                            $scope.detailTicketByIdVenta[index].unidadMedidaGranel = salidaGranel;
                            $scope.detailTicketByIdVenta[index].cantidad = ($scope.detailTicketByIdVenta[index].cantidad/1000);
                    }
                }

                if (!$scope.$$phase) {
                    $scope.$apply();
                }

                console.log($scope.TAG_CLIENT_CONTROLLER, $scope.detailTicketByIdVenta);
            };

            dbSql.selectRows($scope.TB_SALIDAS_DETALLE_VENTAS_VM, ["*"], "idVenta=?", arrayCondition, querySuccess);

        } else {
            console.log($scope.TAG_CLIENT_CONTROLLER, "getDetailTicketByIdVenta|dbSql null");
        }
    };

    /*
    *TODO: Validar fecha seleccionada
    */
    $scope.validarFechaSeleccionada = function(edit = false){
		var fechaValidar= "";
		if(edit)
			fechaValidar = $scope.objectsaveEditClient.fecha_nacimiento;
		else
			fechaValidar = $scope.objectClient.fecha_nacimiento;
        var fechaHoy = new Date();
        var fechaHoyAux = $scope.formatPaymenysDate(fechaHoy, "yyyy/mm/dd");
        var fechaPromesaFormateada = $scope.formatPaymenysDate(new Date(fechaValidar), "yyyy/mm/dd");
        if(fechaHoyAux == fechaPromesaFormateada){
            $scope.fechaSeleccionadaCorrecta = true;
        }
        else if(fechaValidar < fechaHoy){
            $scope.fechaSeleccionadaCorrecta = true;
        }else{
            $scope.fechaSeleccionadaCorrecta = false;
            alert("Fecha incorrecta, por favor elige otra fecha");
        }
    };

    $scope.callClientFunction = function(clientPhone) {
        clientPhone = ""+parseInt(clientPhone);
        if (clientPhone != null && clientPhone != undefined && clientPhone.length == 10) {
            window.plugins.CallNumber.callNumber(function(){console.log('callaing cellphone')}, function(){console.log('error calling cellphone')}, clientPhone, true);
        } else {
            $scope.warningMessage("Verifique el Teléfono del cliente.");
        }
    };

    /*
    *TODO: Limpiar clientes
    */
    $scope.cleanClient = function() {
        $scope.objectClient = [];
        $scope.hideModalNewClient();
    };

    /*
    *TODO: Habilitar busqueda de clientes
    */
    $rootScope.habilitarBusquedaCliente = function() {
        if ($scope.showNavTittle == 1) {
            $("#buscarClienteNavId span").hide();
            $("#buscarClienteNavId input").show();
            $scope.showNavTittle = 0;
        } else {
            $("#buscarClienteNavId span").show();
            $("#buscarClienteNavId input").hide();
            $scope.showNavTittle = 1;
            $rootScope.busquedaClientes = "";
            $("#buscarClienteNavId input").val("");
            $scope.getClientsFromDb("idCliente");
        }
    };


    $rootScope.buscarClienteFromNav = function() {
        $scope.busquedaClientes = $("#buscarClienteNavId input").val();
        var subSearchClients = $scope.busquedaClientes;
        if (subSearchClients != null && subSearchClients != undefined && String(subSearchClients).length > 2) {
            $scope.getClientsFromDb("idCliente", subSearchClients);

        } else if (subSearchClients == "") {
            $scope.getClientsFromDb("idCliente");
        } else {
            console.log($scope.TAG_CLIENT_CONTROLLER, "longitud de busqueda <= 3");
        }
    }

    $rootScope.backToMybussines = function() {
        $location.path("/mi-negocio-mosaico");
    };

    $scope.sendWhatsApp = function(clientName, totalAmount, clientPhone) {
        var messageToShare = "Hola " + clientName + ", " + $rootScope.nombreMacario + " te recuerda tu promesa de pago.\nTotal a liquidar " + totalAmount + ".\nVirtualMarket, tu tienda más cercana.";
        
        clientPhone = ""+parseInt(clientPhone);
        if (clientPhone != null && clientPhone != undefined && clientPhone.length == 10) {
            window.open("https://api.whatsapp.com/send?l=pt_br&phone=521"+clientPhone+"&text="+messageToShare,"_system");
        }else{
			window.open("https://api.whatsapp.com/send?l=pt_br&text="+messageToShare,"_system");
        }
    };

    $scope.callClient = function(indexCallClient) {
        console.log($scope.TAG_CLIENT_CONTROLLER, "indexCallClient: " + indexCallClient);
    };

    $scope.sendAccount = function(indexSendAccount) {
        console.log($scope.TAG_CLIENT_CONTROLLER, "indexSendAccount: " + indexSendAccount);
    };

    $scope.aceptarEliminarCliente = function () {
        console.log($scope.TAG_CLIENT_CONTROLLER, "aceptar eliminar cliente");
        //$scope.hideModalConfirmDeleteClient();
        $scope.deleteClient();
    };

    $scope.cancelarEliminarCliente = function () {
        console.log($scope.TAG_CLIENT_CONTROLLER, "se cancelo la eliminacion de cliente");
        $scope.hideModalConfirmDeleteClient();
    };

    $scope.showModalNewClient = function () {
        $scope.getNextClientId();
        $scope.objectClient.sexo = 1;
        $('#alertModalNewClient').modal('show');
        $('#alertModalNewClient').on("shown.bs.modal", function () {
            //Carga de calendario
            $('.datepicker').datepicker({
                autoclose: true,
                disableTouchKeyboard: true,
                language: "es",
                format: 'dd/mm/yyyy',
                setDate: $scope.objectClient.fecha_nacimiento
            });
            $("#fechaNacimiento").val($scope.objectClient.fecha_nacimiento);
        })
    };

    $scope.hideModalNewClient = function () {
        $('#alertModalNewClient').modal('hide');
    };

    $scope.showModalEditClient = function (parEditClient) {
        $scope.objectsaveEditClient = [];
        $scope.objectsaveEditClient.idCliente = parEditClient.idCliente;
        $scope.objectsaveEditClient.nombre = parEditClient.nombre != undefined ? parEditClient.nombre : "";
        $scope.objectsaveEditClient.apPaterno = parEditClient.apPaterno != undefined ? parEditClient.apPaterno : "";
        $scope.objectsaveEditClient.apMaterno = parEditClient.apMaterno != undefined ? parEditClient.apMaterno : "";

        var alias = parEditClient.alias != undefined ? parEditClient.alias : "";
        if (alias.includes("undefined")) {
            alias = "";
        }
        $scope.objectsaveEditClient.alias = alias;

        var email = parEditClient.email != undefined ? parEditClient.email : "";
        if (email.includes("undefined")) {
            email = "";
        }

        $scope.objectsaveEditClient.email = email;
        $scope.objectsaveEditClient.credito = parEditClient.credito != "" ? parEditClient.credito != undefined ? parEditClient.credito : 0 : 0;
        $scope.objectsaveEditClient.telefonoUno = parseInt(parEditClient.telefonoUno);
        $scope.objectsaveEditClient.sexo = parEditClient.sexo;

        // $scope.objectsaveEditClient.fecha_nacimiento = $scope.formatPaymenysDateUTC(new Date(parEditClient.fecha_nacimiento), "yyyy/mm/dd");
        // if ($scope.objectsaveEditClient.fecha_nacimiento != null && $scope.objectsaveEditClient.fecha_nacimiento != undefined && $scope.objectsaveEditClient.fecha_nacimiento != '') {
        //     $scope.objectsaveEditClient.fecha_nacimiento = new Date($scope.objectsaveEditClient.fecha_nacimiento);
        // }

        $('#alertModalEditClient').modal('show');
        $('#alertModalEditClient').on("shown.bs.modal", function () {
            if (parEditClient.fecha_nacimiento) {
                let fechaNacimiento = parEditClient.fecha_nacimiento.split('-');
                $scope.objectsaveEditClient.fecha_nacimiento = $scope.formatPaymenysDate(new Date(fechaNacimiento[1] + '/' + fechaNacimiento[2] + '/' + fechaNacimiento[0]), "dd/mm/yyyy");
            } else {
              $scope.objectsaveEditClient.fecha_nacimiento = "";
            }
            //Carga de calendario
            $('.datepicker').datepicker({
                autoclose: true,
                disableTouchKeyboard: true,
                language: "es",
                format: 'dd/mm/yyyy',
                setDate: $scope.objectsaveEditClient.fecha_nacimiento
            });
            $("#fechaNacimiento").val($scope.objectsaveEditClient.fecha_nacimiento);
        })

        $scope.objectsaveEditClient.direccion = parEditClient.direccion;
        $scope.objectsaveEditClient.total = parEditClient.total;
    };

    $scope.hideModalEditClient = function() {
        $('#alertModalEditClient').modal('hide');
    };

    $scope.showModalDeleteClient = function (parDeleteClient) {
        $scope.hideModalEditClient();
        $scope.objectDeleteClient = [];
        $scope.objectDeleteClient.idCliente = parDeleteClient.idCliente;
        $scope.objectDeleteClient.nombre = parDeleteClient.nombre;

        $('.dropdown.open .dropdown-toggle').dropdown('toggle');
        $('#toastConfirmarAceptarEliminarCliente').fadeIn();
        console.log($scope.TAG_CLIENT_CONTROLLER, "showModalDeleteClient");
    };

    $scope.hideModalConfirmDeleteClient = function () {
        $("#toastConfirmarAceptarEliminarCliente").fadeOut();
        console.log($scope.TAG_CLIENT_CONTROLLER, "close showModalDeleteClient");
    };

    $scope.hideModalDeleteClient = function (parDeleteClient) {
        $('#alertModalDeleteClient').modal('hide');
    };

    $scope.showModalPayClient = function () {
        $('#alertModalPayClient').modal('show');
    };

    $scope.showModalLiquidateCustomer = function (clientPayment, index) {
        $scope.objClientPayment = [];
        $scope.getNextPaymentId();
        $scope.objClientPayment.idCliente = clientPayment.idCliente;
        $scope.objClientPayment.monto = clientPayment.debe;
        $scope.objClientPayment.abono = 0;
        $scope.objClientPayment.indexClient = index;
        $('#alertModalLiquidateCustomer').modal('show');
    };

    $scope.hideModalLiquidateCustomer = function () {
        $('#alertModalLiquidateCustomer').modal('hide');
    };

    $scope.showModalClientFilter = function () {
        $('#alertModalClientFilter').modal('show');
    };

    $scope.showModalPaymentHistory = function (indexPaymentCliente) {
        $scope.getPaymentHistoryByClient(indexPaymentCliente);
        $('#alertModalPaymentHistory').modal('show');
    };

    $scope.showModalDetailTicket = function (idVenta) {
        $scope.getDetailTicketByIdVenta(idVenta);
        $('#alertModalTicketDetail').modal('show');
    };

    $scope.exitoShow = function(msg){
        $(".text_exito").html(msg);
        $(".div_exitoVenta").slideDown( "slow" );
        setTimeout(function(){
            $(".div_exitoVenta").slideUp( "slow" );
        }, 2000);
    };

    $scope.warningMessage = function(message) {
        $scope.messageShow("<strong>¡Alerta!</strong> "+message);
    };

    /*
    * TODO: Cargar clientes de Base de Datos
    */
    $scope.getClientsFromDb("nombre");

});
