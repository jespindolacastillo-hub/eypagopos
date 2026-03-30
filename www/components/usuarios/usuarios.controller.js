'use strict';

app.controller('UsuariosCtrl', ['$scope', '$rootScope', '$location'
    //, 'AuthService','SecurityService'
    ,'UsuariosService', '$timeout','usuariosConstant',
    function( $scope, $rootScope, $location
    //, AuthService, SecurityService
    ,UsuariosService, $timeout, usuariosConstant) {

    $scope.user                     = {};
    $scope.user.rol                 = 1;
    $scope.user.accesos             = {};
    $scope.modulo                   = {};
    $scope.modulo.estatusUser       = 1;

    $scope.userCopy                 = {};
    $scope.userCopy.accesos         = {};
    $scope.titleModal               = "Agregar Nuevo Cajero";
    $scope.modulos                  = [];
    $scope.newUser                  = true;
    $scope.patternNumbersLetters    = usuariosConstant.patternNumbers;
    $scope.patternLetters           = usuariosConstant.patternLetters;
    //setear instancia de firebase
    UsuariosService.setFirebase(firebase);
    $scope.settings = {
                      cols : 3,
                      options : [{
                         titulo:'test1',
                         icon :'H',
                         param: {
                                nombre: 'oscar',
                                apellidos : 'reyes'
                          }},{
                          titulo:'test2',
                          icon :'G',
                          param: {
                                 nombre: 'luis',
                                 apellidos : 'ortiz'
                           }},{
                           titulo :"test3",
                           icon :'I',
                           param: {
                                  nombre: 'juan',
                                  apellidos : 'mateo'
                            }},{
                            titulo :"test4",
                            icon :'J',
                            param: {
                                   nombre: 'juan',
                                   apellidos : 'mateo'
                             }}],
                        };

    $scope.headToolsFunction= function(param){
      alert(param.nombre +" "+param.apellidos);
    };

    $rootScope.direccion = $location.path();
    $scope.setHeadTools = function(){

        /*{
            titleBtn:'Nuevo Cajero',
            iconBtn:'glyphicon glyphicon-ok',
            functionBtn : 'abrirNuevoUsuario();$event.stopPropagation();$event.preventDefault();'
        };*/
    };

    /**
     * Settea el objeto dialog para la directiva que muestra el dialog.
     * @author oreyes@virtualmarket.mx
     */
    $scope.setDialog = function(visible, title, text) {
        // if(visible){
        //     $scope.messageShowClient("<strong>"+title+"</strong>"+text);
        // }
        $timeout(function(){
            $scope.dialog = {
                visible: visible,
                title: title,
                text: text
            }
        },500);
    };

     /**
     * Settea el objeto dialog para la directiva que muestra el dialog.
     * @author oreyes@virtualmarket.mx
     */
    $scope.setLoadDialog = function(visible) {
        $timeout(function(){
            $scope.loadDialog = {
                visible: visible
            }
        },500);
    };

    /**
     * Genera el registro de un usuario para la app.
     * valida la conexion de internet y el formulario de registro
     *
     * @author oreyes@virtualmarket.mx
     */
    $scope.guardarUsuario = function()
    {
        var encriptSuccess = function(dataEncripted)
	      {
            if( !$scope.user.correo ){
               $scope.user.correo = "";
            }

            if( !$scope.user.celular ){
               $scope.user.celular = "";
            }

            $scope.userCopy = angular.copy($scope.user);

            delete $scope.userCopy.confirmarPass;
            $scope.userCopy.rol              = parseInt($scope.userCopy.rol, 10);
            $scope.userCopy.contrasenia      = dataEncripted[0];
            $scope.user.rol              = parseInt($scope.user.rol, 10);
            $scope.user.contrasenia          = dataEncripted[0];

            if($scope.newUser)
            {
                $scope.saveAccessos();
            } else {
                $("#registro").modal("hide");
                $scope.editUser();
            }
        };

		var EncriptFail = function(msg){
            $scope.setLoadDialog(false);
			requestRegister = null;
		};

        $scope.setLoadDialog(true);

        if ($scope.nuevoUsuario.$valid &&
            ($(".emailForm").val() == "" || $scope.validaCorreo($(".emailForm").val()))
            &&
            ($(".celForm").val() == "" || $(".celForm").val().length == 10)
        )
        {
            if($rootScope.networkStatusConnection)
            {
                if($scope.user.contrasenia == $scope.user.confirmarPass)
                {

                    UsuariosService.getUsuario($scope.user,
                    function(tx,resultSet)
                    {
                      //  console.warn(resultSet.rows);
                        //Se agrega validacion para consultar en BD y que no duplique usuarios
                        $("#registro").modal("hide");
                        if(resultSet.rows.length > 0 && $scope.newUser)
                        {
                            $scope.setLoadDialog(false);

                            $scope.setDialog(true, 'Error', 'No pueden existir usuarios con el mismo nombre de usuario.');
                        }else{
                            encriptarThread([$scope.user.contrasenia],encriptSuccess, EncriptFail);
                        }
                    }, function(){
                        $scope.setLoadDialog(false);

                        $scope.cerrarEdicion();
                        $scope.setDialog(true, 'Error', 'Ocurrio un problema al guardar el usuario');
                    });
                } else {
                    $scope.setLoadDialog(false);

                    $("#registro").modal("hide");
                    $scope.setDialog(true, 'Error', '¡Los campos contraseña y confirmar contraseña no son iguales!');
                }
            } else {
                $scope.setLoadDialog(false);

                $scope.cerrarEdicion();
                $scope.setDialog(true, 'Error', '!Esta operacion requiere conexion a internet!');
            }
        }else{
            $scope.setLoadDialog(false);

            $scope.getUsersByTienda();

            let msgError = "¡El formulario de registro no es valido!";
            if(!$(".nombreForm").val() || $(".nombreForm").val() == ""){
                msgError = "El campo Nombre es obligatorio.";
            }else if($(".nombreForm").val().length < 6){
                msgError = "El campo Nombre debe ser minimo a 6 caracteres";
            }else if(!$(".usuarioForm").val() || $(".usuarioForm").val() == ""){
                msgError = "El campo Usuario es obligatorio.";
            }else if($(".usuarioForm").val().length < 6){
                msgError = "El campo Usuario debe ser minimo a 6 caracteres";
            }else if(!$(".contraseniaForm").val() || $(".contraseniaForm").val() == ""){
                msgError = "El campo Contraseña es obligatorio.";
            }else if($(".contraseniaForm").val().length < 6){
                msgError = "El campo Contraseña debe ser minimo a 6 caracteres";
            } else if(!$(".confirmarPassForm").val() || $(".confirmarPassForm").val() == ""){
                msgError = "El campo Confirmar contraseña es obligatorio.";
            } else if($(".confirmarPassForm").val().length < 6){
                msgError = "El campo Confirmar contraseña debe ser minimo a 6 caracteres";
            }else if($(".emailForm").val() != "" && !$scope.validaCorreo($(".emailForm").val())){
                msgError = "Ingresa un correo valido.";
            }else if($(".celForm").val() != "" && $(".celForm").val().length != 10){
                msgError = "El campo Celular deben ser igual a 10 caracteres";
            }
            $scope.setDialog(true, 'Error', msgError);
            $("#registro").modal("hide");
        }
    };

    $scope.validaCorreo = function(email) {
        var re = /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
        return re.test(email);
    };

    /**
     * Genera el registro de un usuario para la app.
     * valida la conexion de internet y el formulario de registro
     *
     * @author orojas@virtualmarket.mx
     */
    $scope.guardarRepartidor = function()
    {
        var encriptSuccess = function(dataEncripted)
	      {
            if( !$scope.user.correo ){
               $scope.user.correo = "";
            }

            if( !$scope.user.celular ){
               $scope.user.celular = "";
            }

            $scope.userCopy = angular.copy($scope.user);

            delete $scope.userCopy.confirmarPass;
            $scope.userCopy.rol              = 3;
            $scope.userCopy.contrasenia      = dataEncripted[0];
            $scope.user.rol              = 3;
            $scope.user.contrasenia          = dataEncripted[0];

            if($scope.newUser)
            {
                $scope.saveAccessos();
            } else {
                $("#nuevoRepartidor").modal("hide");
                $scope.editUser();
            }
        };

		var EncriptFail = function(msg){
            $scope.setLoadDialog(false);
			requestRegister = null;
		};

        $scope.setLoadDialog(true);

        if ($scope.nuevoUsuario.$valid)
        {
            if($rootScope.networkStatusConnection)
            {
                if($scope.user.contrasenia == $scope.user.confirmarPass)
                {

                    UsuariosService.getUsuario($scope.user,
                    function(tx,resultSet)
                    {
                      //  console.warn(resultSet.rows);
                        //Se agrega validacion para consultar en BD y que no duplique usuarios
                        $("#nuevoRepartidor").modal("hide");
                        if(resultSet.rows.length > 0 && $scope.newUser)
                        {
                            $scope.setLoadDialog(false);

                            $scope.setDialog(true, 'Error', 'No pueden existir usuarios con el mismo nombre de usuario.');
                        }else{
                            encriptarThread([$scope.user.contrasenia],encriptSuccess, EncriptFail);
                        }
                    }, function(){
                        $scope.setLoadDialog(false);

                        $scope.cerrarEdicion();
                        $("#nuevoRepartidor").modal("hide");
                        $scope.setDialog(true, 'Error', 'Ocurrio un problema al guardar el usuario');
                    });
                } else {
                    $scope.setLoadDialog(false);

                    $("#nuevoRepartidor").modal("hide");
                    $scope.setDialog(true, 'Error', '¡Los campos contraseña y confirmar contraseña no son iguales!');
                }
            } else {
                $scope.setLoadDialog(false);

                $scope.cerrarEdicion();
                $("#nuevoRepartidor").modal("hide");
                $scope.setDialog(true, 'Error', '!Esta operacion requiere conexion a internet!');
            }
        }else{
            $scope.setLoadDialog(false);

            $scope.getUsersByTienda();
            $("#nuevoRepartidor").modal("hide");
            $scope.setDialog(true, 'Error', '¡El formulario de registro no es valido!');
        }
    };

    /**
     * Formar arreglo con accesos para los modulos.
     *
     * @author oreyes@virtualmarke.mx
     * @since 06/03/2017
     */
    $scope.saveAccessos = function()
    {
        angular.forEach($scope.modulos, function(value, key)
        {
            var sizeSubModulos = Object.keys(value.subModulos).length;
            if(sizeSubModulos > 0 ){
                $scope.userCopy.accesos[key] = false;
                angular.forEach(value.subModulos, function(value, key)
                {
                    if($scope.userCopy.accesos[key]){
                        $scope.userCopy.accesos[key] = true;
                    }else {
                        $scope.userCopy.accesos[key] = false;
                    }
                });
            }else {
                if($scope.userCopy.accesos[key]){
                    $scope.userCopy.accesos[key] = true;
                }else {
                    $scope.userCopy.accesos[key] = false;
                }
            }
        });
        //console.warn($scope.userCopy.accesos);

        var successFunction = function(){
            var saveSuccessSql = function(saved)
            {
              console.log(saved)
              $scope.user.statusUsuario  = true;
              $scope.user.statusSesion   = false;
              delete $scope.user.confirmarPass;

              var savedUser = UsuariosService.saveUser(infoService.idTienda, $scope.user);

              //Validar si el usuario fue guardado con exito.
              if(savedUser && saved)
              {
                  // $("#registro").modal("hide");
                  $scope.user               = {};
                  $scope.user.accesos       = {};
                  $scope.getUsersByTienda();
                  $scope.setLoadDialog(false);
                  $scope.setDialog(true, 'Exitoso', '¡Se dio de alta correctamente al usuario!');

              } else {
                  $("#registro").modal("hide");

                  $scope.setLoadDialog(false);
                  $scope.setDialog(true, 'Error', '¡Ocurrio un problema al intentar guardar el registro!');
              }
            };
            $scope.user.accesos = angular.copy($scope.userCopy.accesos);
            UsuariosService.saveUserSql($scope.userCopy,saveSuccessSql);
            //console.warn("success save modulos ", $scope.user.accesos);
            delete $scope.userCopy.accesos;
        };

        UsuariosService.saveModulosSql($scope.userCopy , successFunction);
    }
    /**
     * Cambiar estatus para los modulos
     *
     * @author oreyes@virtualmarke.mx
     * @since 06/03/2017
     */
    $scope.changeEstatusAccessos = function(modulo)
    {
        if($scope.newUser)
        {
            $scope.user.accesos[modulo.id_modulo] = modulo.estatusUser;
        } else {
            if($rootScope.networkStatusConnection)
            {
                var changeAccessSuccess = function(){
                    UsuariosService.changeEstatusModulo(modulo, $scope.user, infoService.idTienda);
                    alert("se cambio el estatus correctamente");
                };

                UsuariosService.changeEstatusModuloSql(modulo, $scope.user, changeAccessSuccess);
            } else {
                $scope.cerrarEdicion();
                $scope.setDialog(true, 'Error', '!Esta operacion requiere conexion a internet!');
            }
        }

    };

    /**
     * funcion para cambiar de estatus un usuario
     *
     * @author oreyes@virtualmarke.mx
     * @since 05/03/2017
     */
    $scope.changeEstatusUsuario = function(user)
    {
        if($rootScope.networkStatusConnection)
        {
            $scope.setLoadDialog(true);

            var changeSuccess = function()
            {
                var estatus = user.estatus_usuario == usuariosConstant.usuarioInactivo ? false : true;
                var userObject = {"statusUsuario": estatus};
                UsuariosService.changeEstatusUser(infoService.idTienda, user, userObject);

                $scope.getUsersByTienda();
                $scope.setLoadDialog(false);
                $scope.setDialog(true, 'Satisfactorio', '¡Se cambio de estatus correctamente al usuario!');

            };
            var estatusSql = user.estatus_usuario == usuariosConstant.usuarioInactivo ? 'false' : 'true';

            var userObjectSql = {estatus_usuario:estatusSql};
            UsuariosService.changeEstatusUserSql(user, changeSuccess, userObjectSql);
        } else {
                $scope.cerrarEdicion();
                $scope.setDialog(true, 'Error', '!Esta operacion requiere conexion a internet!');
        }


    };


    /**
     * funcion para cambiar de estatus un usuario
     *
     * @author oreyes@virtualmarke.mx
     * @since 02/08/2017
     */
    $scope.changeEstatusSession = function(user)
    {
        if($rootScope.networkStatusConnection)
        {
            $scope.setLoadDialog(true);

            var changeSuccess = function()
            {
                var estatus = user.estatus_sesion == usuariosConstant.usuarioInactivo ? false : true;
                var userObject = {"statusSesion": estatus};
                UsuariosService.changeEstatusUser(infoService.idTienda, user, userObject);

                $scope.getUsersByTienda();
                $scope.setLoadDialog(false);
                $scope.setDialog(true, 'Satisfactorio', '¡Se desbloquea al usuario correctamente!');

            };
            // se agrega constante para poner flag en false y desbloquear al usuario.
            user.estatus_sesion = usuariosConstant.usuarioInactivo;

            var estatusSql = user.estatus_sesion == usuariosConstant.usuarioInactivo ? 'false' : 'true';

            var userObjectSql = {estatus_sesion :estatusSql};
            UsuariosService.changeEstatusUserSql(user, changeSuccess, userObjectSql);
        } else {
                $scope.cerrarEdicion();
                $scope.setDialog(true, 'Error', '!Esta operacion requiere conexion a internet!');
        }


    };

    /**
     * funcion para eliminar usuarios
     *
     * @author oreyes@virtualmarke.mx
     * @since 05/03/2017
     */
    $scope.removeUsuario = function()
    {
        if($rootScope.networkStatusConnection)
        {
            if($scope.user.rol == 3){
                $("#nuevoRepartidor").modal("hide");
            }else{
                $("#registro").modal("hide");
            }            

            $scope.setLoadDialog(true);

            var changeSuccess = function()
            {
                UsuariosService.removeUser(infoService.idTienda, $scope.user);
                $scope.user               = {};
                $scope.user.accesos       = {};

                $scope.getUsersByTienda();
                $scope.setLoadDialog(false);
                $scope.setDialog(true, 'Satisfactorio', '¡Se elimino al usuario correctamente!');
            };

            var removeError = function()
            {
                $scope.setLoadDialog(false);
                $scope.setDialog(true, 'Error', '¡Ocurrio un error al intentar eliminar el registro!');
            };
            UsuariosService.removeUserSql($scope.user, changeSuccess, removeError);

        } else {
            $scope.cerrarEdicion();
            $scope.setDialog(true, 'Error', '!Esta operacion requiere conexion a internet!');
        }
    };

    /**
     * @author oreyes@virtualmarket.mx
     * @since 05/03/2017
     */
    $scope.setUserEdicion = function(user)
    {
        var decriptSuccess = function(decript)
        {
            console.warn(decript);
            

            $scope.user.contrasenia    = decript;
            $scope.user.confirmarPass  = decript;

             $timeout(function(){
                if(user.rol == 3){
                    $scope.titleModal = "Editar Repartidor";
                    $("#nuevoRepartidor").modal("show");
                }else{
                    $scope.titleModal = "Editar Cajero";
                    $("#registro").modal("show");
                }                
             },500);
        };

        var decriptFail = function(decript)
        {
            $scope.user.contrasenia    = "";
            $scope.user.confirmarPass  = "";


             $timeout(function(){
                $("#registro").modal("show");
             },500);

        };

        $scope.newUser  = false;

        $scope.user     = user;

        $scope.obtenerModulos();

        desencriptarThread($scope.user.contrasenia, decriptSuccess, decriptFail);

    };

    /**
     * @author oreyes@virtualmarket.mx
     * @since 05/03/2017
     */
    $scope.abrirNuevoUsuario = function()
    {
        $scope.newUser      = true;
        $scope.titleModal   = "Agregar Nuevo Cajero";
        $scope.obtenerModulos();
        if($scope.user.rol == undefined || $scope.user.rol == "")
        {
            $scope.user.rol     = 1;
        }

        $timeout(function()
        {
            $("#registro").modal("show");
        },300);
    };

    /**
     * @author orojas@virtualmarket.mx
     * @since 26/06/2020
     */
    $scope.abrirNuevoRepartidor = function()
    {
        $scope.newUser      = true;
        $scope.titleModal   = "Agregar Nuevo Repartidor";
        $scope.obtenerModulos();
        if($scope.user.rol == undefined || $scope.user.rol == "")
        {
            $scope.user.rol     = 1;
        }

        $timeout(function()
        {
            $("#nuevoRepartidor").modal("show");
        },300);
    };

    /**
     *
     * @author oreyes@virtualmarket.mx
     * @since 05/03/2017
     */
    $scope.cerrarEdicion = function()
    {
        if(!$scope.newUser)
        {
            $scope.user             = {};
            $scope.user.accesos     = {};
            //$scope.obtenerModulos();
            $scope.getUsersByTienda();
            if (!$scope.$$phase) $scope.$apply();
        }

        $("#registro").modal("hide");
     };

     /**
     *
     * @author orojas@virtualmarket.mx
     * @since 26/06/2020
     */
    $scope.cerrarNuevoRepartidor = function(){
        if(!$scope.newUser)
        {
            $scope.user             = {};
            $scope.user.accesos     = {};
            //$scope.obtenerModulos();
            $scope.getUsersByTienda();
            if (!$scope.$$phase) $scope.$apply();
        }

        $("#nuevoRepartidor").modal("hide");
     };

    /**
     * Edita la contraseña del usuario.
     *
     * @author oreyes@virtualmarket.mx
     * @since 06/03/2017
     *
     */
    $scope.editUser = function()
    {
        if($rootScope.networkStatusConnection)
        {
            var successModuloEnc = function(dataEncMod,dataUser)
        		{
              $scope.user.rol = parseInt($scope.user.rol, 10);

              var userObject = {
                  usuario     : dataEncMod[0],
                  nombre      : dataEncMod[1],
                  contrasenia : $scope.user.contrasenia,
                  correo      : dataEncMod[2],
                  celular     : dataEncMod[3],
                  rol         : $scope.user.rol
              };

              var userObjectNoEncript = {
                  usuario     : $scope.user.usuario,
                  nombre      : $scope.user.nombre,
                  contrasenia : $scope.user.contrasenia,
                  correo      : $scope.user.correo,
                  celular     : String($scope.user.celular),
                  rol         : $scope.user.rol
              };

              var changeSuccess = function()
              {
                  UsuariosService.changeEstatusUser(infoService.idTienda, $scope.user, userObjectNoEncript);
                  $scope.user             = {};
                  $scope.user.accesos     = {};
                  $scope.getUsersByTienda();
                  $scope.setLoadDialog(false);
                  $scope.setDialog(true, 'Satisfactorio', '¡Se cambiaron datos del usuario correctamente!');

              };

              UsuariosService.changeEstatusUserSql($scope.user, changeSuccess, userObject);
        		}
        		var arrayDataEnc = [$scope.user.usuario,$scope.user.nombre,$scope.user.correo,String($scope.user.celular)];

        		encriptarThread(arrayDataEnc,successModuloEnc, function(){console.log("Fallo encriptacion de user modulo")});

        } else {
                $scope.cerrarEdicion();
                $scope.setDialog(true, 'Error', '!Esta operacion requiere conexion a internet!');
        }
    };

    /**
     * obtener los usuarios por tienda.
     * @since 01/03/2017
     * @author oreyes@virtualmarket.mx
     *
     */
    $scope.getUsersByTienda = function()
    {
        $scope.users = [];

        var functionSuccess = function(tx,rs)
        {
            if(rs.rows.length > 0 )
            {
              for(var i = 0; i<rs.rows.length; i++)
              {
                var fSuccessDUser = function(dataD,dataUsuario)
                {
                  dataUsuario.usuario = dataD[0];
                  dataUsuario.nombre = dataD[1];
                  if(dataUsuario.correo)
                  {
                    dataUsuario.correo = dataD[2];
                    if(dataUsuario.celular)
                      dataUsuario.celular = dataD[3];
                  }
                  else {
                    if(dataUsuario.celular)
                      dataUsuario.celular = dataD[2];
                  }
                  $timeout(function() {
                    $scope.users.push(dataUsuario)
                  });
                }
                var arrayDataUser = [rs.rows.item(i).usuario,rs.rows.item(i).nombre];
                if(rs.rows.item(i).correo)
                  arrayDataUser.push(rs.rows.item(i).correo);
                if(rs.rows.item(i).celular)
                  arrayDataUser.push(rs.rows.item(i).celular);
                desencriptarThread(arrayDataUser,fSuccessDUser,function(err){console.log("Error al desencriptar data usuario",err)},rs.rows.item(i));
              }
            }else{
                console.warn("la tabla esta vacia");
            }
        };

        var  functionError = function(error){
            console.warn(error);
        };

        UsuariosService.getUsersByTienda(functionSuccess, functionError);
    };

    /**
     * obtener los usuarios por tienda.
     * @since 09/03/2017
     * @author oreyes@virtualmarket.mx
     *
     */
    $rootScope.$on("CallgetUsersByTienda", function(){
       $scope.getUsersByTienda();
    });


    /**
     * obtener los modulos de catalogos.
     *
     * @author oreyes@virtualmarket.mx
     * @since 01/03/2017
     */
    $scope.obtenerModulos = function()
    {
        var functionSuccess = function(tx, resultSet)
        {
            var modulos = {};
            if(resultSet.rows.length > 0 )
            {
                for(var i = 0; i < resultSet.rows.length; i++)
                {
                    //console.warn(resultSet.rows[i]);
                    if(!resultSet.rows[i].ID_PADRE)
                    {
                        modulos[resultSet.rows[i].id_modulo] = resultSet.rows[i];

                        modulos[resultSet.rows[i].id_modulo].subModulos = {};
                        for(var i2 = 0; i2 < resultSet.rows.length; i2++)
                        {
                            //console.warn(resultSet.rows[i2]);
                            if(resultSet.rows[i2].ID_PADRE)
                            {
                                if(modulos[resultSet.rows[i].id_modulo].id_modulo == resultSet.rows[i2].ID_PADRE )
                                {
                                    //modulos[resultSet.rows[i].id_modulo].subModulos.push(resultSet.rows[i2]);
                                    modulos[resultSet.rows[i].id_modulo].subModulos[resultSet.rows[i2].id_modulo] = resultSet.rows[i2];

                                }
                            }
                        }
                    }
                }

                $scope.modulos = modulos;

                console.warn($scope.modulos);
            }else{
                console.warn("la tabla esta vacia");
            }
        };

        var functionError = function(){
            console.warn("error")
        };

        if($scope.newUser)
        {
            UsuariosService.getModulos(functionSuccess, functionError);
        }else {

            UsuariosService.getModulosByUser($scope.user,functionSuccess);
        }
    };

    /**
     * Funcion que abre el historial por usuario.
     *
      * @author oreyes@virtualmarket.mx
      * @since 07/03/2017
     */
     $scope.abrirHistorial = function(id, user)
     {
          $scope.setLoadDialog(true);
        if($rootScope.networkStatusConnection)
        {
            $("[id^=sesion]").collapse("hide");

            $scope.setLoadDialog(false);

            $scope.sessiones = {};

            $scope.sessiones  = UsuariosService.getHistorialSessiones(user.usuario);

            console.warn("abrirHistorial",$scope.sessiones);

            $('#sesion'+id).collapse("toggle");

        } else {
                $scope.setLoadDialog(false);
                $scope.cerrarEdicion();
                $scope.setDialog(true, 'Error', '!Esta operacion requiere conexion a internet!');
        }
     }

     /**
      *
      * @author oreyes@virtualmarket.mx
      * @since 07/03/2017
      */
     $scope.decriptPass = function(pass)
     {
        $scope.setLoadDialog(true);

         var decriptSuccess = function(decript){
            $scope.setLoadDialog(false);
            $scope.setDialog(true, 'Contraseña de usuario',decript);
        };

        var decriptFail = function(decript){
            $scope.setLoadDialog(false);
            $scope.setDialog(true, 'Ocurrio un problema al obtener la contraseña.',decript);
        };

        desencriptarThread(pass, decriptSuccess, decriptFail);
     };

     /**
      * Funcion que envia llamada a usuario
      *
      * @required plugin callnumber
      * @author oreyes@virtulmarket.mx
      * @since 14/03/2017
      * @param phoneNumber : string al que se va marcar
      *
      */
     $scope.callUser = function(phoneNumber)
    {
        if (phoneNumber != "" && phoneNumber != null && phoneNumber != undefined) {
            window.plugins.CallNumber.callNumber(function(){console.log('calling cellphone')}, function(){console.log('error calling cellphone')}, phoneNumber, true);
        } else {
            $scope.messageShowClient("Verifique el Teléfono del usuario.");
        }
    };

    $scope.setHeadTools();
    $scope.getUsersByTienda();
    $scope.obtenerModulos();

    $("[data-toggle=popover]").popover();
    $scope.messageShowClient = function(msg, time){
        $(".div_error_messageCajero").html(msg);
        navigator.vibrate(60);
        $(".div_errorCajero").slideDown( "slow" );
        var tiempo = 4000;
        if(time) tiempo = time;
        setTimeout(function(){
            $(".div_errorCajero").slideUp( "slow" );
        }, tiempo);
    };
}]);
