'use strict'

angular.module('app.usuarios.service', [])

.service('UsuariosService', ['$q','$firebaseArray','$firebaseObject','usuariosConstant', function($q, $firebaseArray,$firebaseObject, usuariosConstant)
{
	/**
	 * instancia de firebase
	 *
	 * @author oreyes@virtualmarket.mx
	 * @since 01/03/2017
	 */
	var firebase = null;

	/**
	 * setear una instancia de firebase
	 *
	 * @author oreyes@virtualmarket.mx
	 * @since 01/03/2017
	 *
	 */
	this.setFirebase = function(firebase){
		this.firebase = firebase;
	};

	/**
	 * obtener una instancia de firebase
	 *
	 * @author oreyes@virtualmarket.mx
	 * @since 01/03/2017
	 */
	this.getFirebase = function(firebase){
		return this.firebase;
	};

	/**
	 * Guarda al usuario en firebase.
	 * @author oreyes@virtualmarket.mx
	 * @since 07/03/2017
	 *
	 */
	this.saveUser = function(tiendaKey, user)
	{
		var saved = false;

		if (user != null && this.getFirebase() != null)
		{
			var childValue = user.usuario;
			var ref = this.getFirebase().database().ref('Tiendas/'+tiendaKey+'/usuarios').child(childValue);
			user.celular = String(user.celular);
			delete user.usuario;
			ref.set(user);
			saved = true;
		}

		return saved;
	};

	/**
	 * Guarda usuario en SQL lite.
	 *
	 * @author oreyes@virtualmarket.mx
	 * @since 07/03/2017
	 *
	 */
	this.saveUserSql = function(user, functionSuccessInsert)
	{
		delete user.contrasena;
    delete user.accesos;

		user.movil_id = 0;
		user.alias_movil = '';
		user.estatus_usuario = true;
		user.estatus_sesion = false;
		user.mac_adress = '';

		var successModuloEnc = function(dataEncMod,dataUser)
		{
			dataUser.usuario = dataEncMod[0];
			dataUser.nombre = dataEncMod[1];
			dataUser.correo = dataEncMod[2];
			dataUser.celular = dataEncMod[3];
			dbSql.insertRow("tb_usuarios",dataUser, functionSuccessInsert);
		}
		var arrayDataEnc = [user.usuario,user.nombre,user.correo,user.celular];

		encriptarThread(arrayDataEnc,successModuloEnc, function(){console.log("Fallo encriptacion de user modulo")},user);
	};

	/**
	 * Remueve al usuario de firebase
	 *
	 * @author oreyes@virtualmarket.mx
	 * @since 07/03/2017
	 */
	this.removeUser = function(tiendaKey, user)
	{
		var ref = null;

		//var estatus = user.estatus_usuario == usuariosConstant.usuarioInactivo ? false : true;
		if(this.getFirebase() != null){
			ref = this.getFirebase().database()
						.ref('Tiendas/'+tiendaKey+'/usuarios')
						.child(user.usuario);

			ref.remove();
		}
	};

	/**
	 * Funcion para remover usuario de SQL lite
	 *
	 * @author oreyes@virtualmarket.mx
	 * @since 07/03/2017
	 */
	this.removeUserSql = function(user, functionSuccess, functionError)
	{
		var successModuloEnc = function(dataEncMod,dataUser)
		{
			var searchSQL    = "delete from tb_usuarios where usuario = '"+dataEncMod[0]+"'";
			var arrayData    = [];

			dbSql.makeInDB(searchSQL, arrayData, function(){
				var searchSQL    = "delete from tb_usuarios_modulos where usuario = '"+dataEncMod[0]+"'";
				var arrayData    = [];

				dbSql.makeInDB(searchSQL, arrayData, functionSuccess, functionError);
			}, functionError);
		}
		var arrayDataEnc = [user.usuario];

		encriptarThread(arrayDataEnc,successModuloEnc, function(){console.log("Fallo encriptacion de user modulo")},user);
	}

	/**
	 * cambiar estatus de usuario
	 * @author oreyes@virtualmarket.mx
	 * @since 05/03/2017
	 *
	 */
	this.changeEstatusUserSql = function(user, changeSuccess, userObject)
	{
		var successModuloEnc = function(dataEncMod,dataUser)
		{
			var arrayCondition=["usuario = ?"];
			var arrayDataCondition = [dataEncMod[0]];

			dbSql.updateRows("tb_usuarios",dataUser,arrayCondition,arrayDataCondition,changeSuccess);
		}
		var arrayDataEnc = [user.usuario];

		encriptarThread(arrayDataEnc,successModuloEnc, function(){console.log("Fallo encriptacion de user modulo")},userObject);
	};

	/**
	 * cambiar estatus de usuario
	 *
	 * @author oreyes@virtualmarket.mx
	 * @since 05/03/2017
	 *
	 */
	this.changeEstatusUser = function(tiendaKey, user, userObject)
	{
		var ref = null;
		delete userObject.usuario;
		if(this.getFirebase() != null){
			ref = this.getFirebase().database()
						.ref('Tiendas/'+tiendaKey+'/usuarios')
						.child(user.usuario);

			ref.update(userObject);
		}
	};

	/**
	 * Guardar modulos en SQL Lite.
	 *
	 * @author oreyes@virtualmarket.mx
	 * @since 07/03/2017
	 *
	 */
	this.saveModulosSql = function( user , functionSuccessInsert)
	{
		var successModuloEnc = function(dataEncMod,dataUser)
		{
			var arrayUsuariosModulos = [];

			angular.forEach(dataUser.accesos, function(value, key)
			{
				console.warn("key "+ key +"value "+value);
				var usuariosModulos = {
					usuario : dataEncMod[0],
					id_modulo : key,
					ESTATUS : value
				}
				arrayUsuariosModulos.push(usuariosModulos);
			});

			console.warn(arrayUsuariosModulos);
			dbSql.insertArrayRows("tb_usuarios_modulos" ,arrayUsuariosModulos, functionSuccessInsert);
		}
		var arrayDataEnc = [user.usuario];

		encriptarThread(arrayDataEnc,successModuloEnc, function(){console.log("Fallo encriptacion de user modulo")},user);
	};

	/**
	 * Actualizar banderas de modulos en bd local
	 *
	 * @author oreyes@virtualmarket.mx
	 * @since 07/03/2017
	 *
	 */
	this.changeEstatusModuloSql = function(modulo, user, changeSuccess)
	{
		var successModuloEnc = function(dataEncMod)
		{
			var estatus = modulo.ESTATUS == 1 ? true : false;

			var arrayCondition	   = ["usuario = ? and id_modulo = ?"];
			var arrayDataCondition = [dataEncMod[0], modulo.id_modulo];
			var modulObject = {
				ESTATUS : estatus
			};

			dbSql.updateRows("tb_usuarios_modulos",modulObject,arrayCondition,arrayDataCondition,changeSuccess);
		}
		var arrayDataEnc = [user.usuario];

		encriptarThread(arrayDataEnc,successModuloEnc, function(){console.log("Fallo encriptacion de user modulo")});
	};

	/**
	 * Actualizar banderas de modulos en firebase
	 *
	 * @author oreyes@virtualmarket.mx
	 * @since 07/03/2017
	 *
	 */
	this.changeEstatusModulo = function(modulo, user, tiendaKey)
	{
		var ref = null;

		var estatus = modulo.ESTATUS == 1 ? true : false;

		if(this.getFirebase() != null)
		{
			ref = this.getFirebase().database().ref('Tiendas/'+tiendaKey+'/usuarios/'+user.usuario+'/accesos')
				  .child(modulo.id_modulo);

			ref.set(estatus);
		}

	};

	/**
	 * funcion para obtener todos los usuarios de una tienda.
	 *
	 * @author oreyes@virtualmarket.mx
	 * @since 17/02/2017
	 *
	 * Virtual Market S.A de C.V.
	 */
	this.getUsersByTienda = function(functionSuccess, functionError)
	{
			/*var ref = null;
			if(this.getFirebase() != null )
			{
				ref = this.getFirebase().database().ref('Tiendas/'+tiendaKey).child('usuarios');
			}else{
				return null;
			}

				return $firebaseArray(ref);*/
		var searchSQL    = "select usuario, contrasenia, correo, nombre, celular, rol, descripcion, (case estatus_usuario when 'true' then 1 when 'false' then 0 end) as estatus_usuario, (case estatus_sesion when 'true' then 1 when 'false' then 0 end) as estatus_sesion from tb_usuarios u inner join tb_roles r on (u.rol = r.id_rol) where u.estatus_usuario = 'true' or u.estatus_usuario = 'false' order by nombre asc";
		var arrayData    = [];

		dbSql.makeInDB(searchSQL, arrayData, functionSuccess, functionError);
	};

	/**
	 * otener modulos de tablas locales de SQL
	 *
	 * @author oreyes@virtualmarket.mx
	 * @since 28/02/2017
	 */
	this.getModulos = function(functionSuccess, functionError)
	{
	  /*var ref = null;

	  if(this.getFirebase() !=  null){
		  ref = this.getFirebase().database().ref('catalogos/cajeros/modulos');
	  }else{
		  return null;
	  }

	  return $firebaseArray(ref);*/
	  var arrayColumns = ["*, 0 as estatusUser"];
	  var condition    = "estatus_modulo = 'true'";
	  var arrayData    = [];

	  dbSql.selectRows("tb_modulos", arrayColumns, condition, arrayData, functionSuccess, functionError);
	};

	/**
	 * otener usuarios de tablas locales de SQL
	 *
	 * @author oreyes@virtualmarket.mx
	 * @since 28/02/2017
	 */
	this.getUsuario = function(user, functionSuccess, functionError)
	{
	  /*var ref = null;

	  if(this.getFirebase() !=  null){
		  ref = this.getFirebase().database().ref('catalogos/cajeros/modulos');
	  }else{
		  return null;
	  }

	  return $firebaseArray(ref);*/
	  var arrayColumns = ["*"];
	  var condition    = "usuario = '"+user.usuario+"'";
	  var arrayData    = [];

	  dbSql.selectRows("tb_usuarios", arrayColumns, condition, arrayData, functionSuccess, functionError);
	};

	/**
	 * Query para obtener modulos y usuarios (generado por alex)
	 *
	 * @author oreyes@virtualmarket
	 * @since 07/03/2017
	 */
	this.getModulosByUser = function(user, functionSuccess)
	{
		var successModuloEnc = function(dataEncMod)
		{
			dbSql.makeInDB("SELECT mod.*, (case umod.ESTATUS when 'true' then 1 when 'false' then 0 end) as ESTATUS  FROM tb_usuarios_modulos umod LEFT JOIN tb_modulos mod USING(id_modulo) WHERE umod.usuario = ? AND mod.estatus_modulo = 'true'",[dataEncMod[0]],functionSuccess);
		}
		var arrayDataEnc = [user.usuario];

		encriptarThread(arrayDataEnc,successModuloEnc, function(){console.log("Fallo encriptacion de user modulo")});
	}

	/**
	 * obtener historial de sessiones de firebase
	 *
	 * @author oreyes@VirtualMarket.mx
	 * @since 01/03/2017
	 */
	this.getHistorialSessiones = function(usuarioKey)
	{
		var ref = null;
		if(this.getFirebase() != null)
		{

			ref = this.getFirebase().database()
					.ref('Tiendas/'+infoService.idTienda+'/historialSesiones/')
						.orderByChild("usuario").equalTo(usuarioKey);
		} else {
			return null;
		}
			return $firebaseArray(ref);
	};

	/**
	 *
	 * Registrar los movimientos en session para firebase
	 *
	 * @author oreyes@virtualmarket.mx
	 * @since 09/03/2017
	 *
	 */
	this.saveSessiones = function()
	{
		console.warn("saveSessiones");
		var ref 		= null;
		var usuario 	= infoService.usuarioCajero == undefined ? 0 : infoService.usuarioCajero;
		var date 		= new Date();
		var format 		=  this.formatDate(date);

		var session  = {};
		session.fechaFin = "";
		session.fechaInicio = format;
		session.movilId = infoService.idUsuarioOrigen;
		session.usuario = usuario;

		if(this.getFirebase() != null)
		{

			ref = this.getFirebase().database().ref('Tiendas/'+infoService.idTienda+'/historialSesiones');

			var pushrRef = ref.push(session);

			this.saveSessionKey(pushrRef.key);
		}
	};

	/**
	 * guardar key de session en localStorage
	 *
	 * @author oreyes@virtualmarket.mx
	 * @since 09/03/2017
	 *
	 */
	this.saveSessionKey = function(key)
	{
		console.warn("entro a guardar key session",key);
		localStorage.setItem(usuariosConstant.sessionKey, key);
	};

	/**
	 * remover session key de localStorage
	 * @author oreyes@virtualmarket.mx
	 * @since 09/03/2017
	 *
	 */
	this.removeSessionKey = function(key){
		console.warn("entro a remover key session");
		localStorage.removeItem(usuariosConstant.sessionKey);
	};

	/**
	 * obtener key de session en localStorage
	 *
	 * @author oreyes@virtualmarket.mx
	 * @since 09/03/2017
	 *
	 */
	this.getSessionKey = function()
	{
		var key = localStorage.getItem(usuariosConstant.sessionKey);
		console.warn("entro a obtener key session",key);

		return key;
	};

	/**
	 *
	 * Registrar movimiento cierre de session para firebase
	 *
	 * @author oreyes@virtualmarket.mx
	 * @since 09/03/2017
	 *
	 */
	this.changeSessiones = function()
	{
		var ref 			= null;
		var date 			= new Date();
		var format 			= this.formatDate(date);
		var sessionKey 		= this.getSessionKey();
		var session  		= {};
		session.fechaFin 	= format;

		if(this.getFirebase() != null && sessionKey != undefined)
		{
			ref = this.getFirebase().database()
						.ref('Tiendas/'+infoService.idTienda+'/historialSesiones/').child(sessionKey);

			ref.update(session);

			this.removeSessionKey();
		}
	};

	/**
	 * TOOL- format date anio - mes - dia horas : mins
	 *
	 * @author oreyes@virtualmarket.mx
	 * @since 10/03/2017
	 * @param Date : date fecha instanciada de javascript
	 */
	this.formatDate = function( date ){
		return date.getFullYear()  + "-" + (date.getMonth()+1) + "-" + date.getDate() + " " +date.getHours() + ":" + date.getMinutes();
	};

	this.addVersion = function ( objVersion )
	{
			var ref = null;

			if(this.getFirebase() != null ){
				 this.getFirebase().database().ref('versionTienda/'+infoService.idTienda+"/"+infoService.idUsuarioOrigen).set(objVersion);
			}
	};

	this.getObjectVersion = function ( infoService )
	{
		var obj = {
							'version'   :  infoService.versionApp,
							'app'       :  infoService.idAppMovil,
							'fecha'     :  this.formatDateFull(new Date(),"yyyy-mm-dd hh:mm:ss"),
							'macAddress':  infoService.macAddress
		};

		return obj;
	};

	this.getDetalleVersion = function ( version )
	{
		var ref = null;
		var detailVersion = {};

		var versionStr = this.versionFormat( version );

		if(this.getFirebase() != null ){
			 ref = this.getFirebase().database().ref('configuraciones/EyPagoPos/detalleVersion/'+versionStr);
			  detailVersion = $firebaseObject(ref);
		}

	  return detailVersion;
	};

	 	this.formatDateFull = function(date, format)
		{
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
	        }

	        return fechaFormateada;
	    };

			this.versionFormat = function ( version )
			{
				var versionSplitt = version.split('.');
				var versionStr = "";
				for( var i = 0; i < versionSplitt.length; i++ ){
					versionStr += versionSplitt[i];
				}
				return versionStr;
			};

}]);
