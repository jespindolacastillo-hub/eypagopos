'use strict';

angular.module('app.factoryVM', [])
.factory('$recursosVM',function(){
	return{
		getNameFile:function()
		{
			var d=new Date();
			console.log("Fecha",d);
			var yyyy = d.getFullYear().toString();
			var MM = (d.getMonth()+1).toString(); // getMonth() is zero-based
			var dd  = d.getDate().toString();
			var HH = d.getHours().toString();
			var mm = d.getMinutes().toString();
			var ss = d.getSeconds().toString();
			var ms = d.getMilliseconds().toString();
			return yyyy + (MM[1]?MM:"0"+MM[0]) + (dd[1]?dd:"0"+dd[0]) + (HH[1]?HH:"0"+HH[0]) + (mm[1]?mm:"0"+mm[0]) + (ss[1]?ss:"0"+ss[0])+ms;
		},
		formatDatetoString:function(date, format, sumaMes = true)
		{
	        var fechaFormateada = "No se encontró formato";
	        var anio = date.getFullYear();
	        var mes = date.getMonth();
					if(sumaMes)
				 		mes = mes+1;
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
	        var milisegundos = date.getMilliseconds();

	        //Agregar cualquier formato
	        switch(format){
	            case "yyyy/mm/dd":{
	                fechaFormateada = anio + "/" + mes + "/" + dia;
	                break;
	            }
							case "dd-mm-yyyy":{
	                fechaFormateada = dia + "-" + mes + "-" + anio;
	                break;
	            }
              case "dd/mm/yyyy":{
                  fechaFormateada = dia + "/" + mes + "/" + anio;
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
							case "yyyy-mm-dd hh:mm:ss.ii":{
	                fechaFormateada = anio + "-" + mes + "-" + dia + " " + hora + ":" + minutos + ":" + segundos+"."+milisegundos;
	                break;
	            }
							case "hh:mm:ss":{
	                fechaFormateada = hora + ":" + minutos + ":" + segundos;
	                break;
	            }
	        }

	        return fechaFormateada;
	    },
		compareArray:function(array1, array2)
		{
			var difference  = [];
			var i=0;
			$.grep(array1, function(el) {
				if ($.inArray(el, array2) == -1) difference .push(el);
					i++;
			});

			return difference;
		},
		equalsArray:function(array1, array2)
		{
			var arrayEquals  = [];
			$.grep(array1, function(el) {
				if ($.inArray(el, array2) != -1) arrayEquals .push(el);
					i++;
			});

			return arrayEquals;
		},
		objectFindByKey:function (array, key, value)
		{
			for (var i = 0; i < array.length; i++) {
				if (array[i][key] === value) {
					return array[i];
				}
			}
			return null;
		},
		getKeyByValue:function (array, key, value)
		{
			for (var i = 0; i < array.length; i++) {
				if (array[i][key] === value) {
					return i;
				}
			}
			return null;
		},
		modalDescargaApp:function(telefono,callback)
		{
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

			var obj={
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

			callback();
		},
		divideTarjeta:function(tarjeta)
		{
			let arrayTajeta = {};
			arrayTajeta.inicio = tarjeta.substr(0,8);
			arrayTajeta.fin = tarjeta.substr(-4);

			return arrayTajeta;
		},
		sumaDiasDate:function(fecha,dias) {
	    fecha.setDate(fecha.getDate() + dias);
			return fecha;
		}
	}
})
.factory("$Validate",function() {
	return {
		isNumber:function(numeroValidate,isNegativo=true,isEntero = false){
			numeroValidate = numeroValidate+"";
			var toValidate = true;

			if(isNegativo && numeroValidate < 0 ){
				toValidate =  false;
			}

			if(isNegativo && numeroValidate.includes("-") ){
				toValidate =  false;
			}

			if(numeroValidate.includes("e") || numeroValidate.includes("E") ){
				toValidate =  false;
			}

			if(numeroValidate == ""){
				toValidate =  false;
			}

			if(!$.isNumeric(numeroValidate))
			{
				toValidate = false;
			}

			if(isEntero && (numeroValidate != (parseInt(numeroValidate)+"")))
			{
				toValidate = false;
			}

			return toValidate;
		},
		isDate:function(fecha,separador) {
			var fechaf = fecha.split(separador);
			var y = fechaf[0];
			var m = fechaf[1];
			var d = fechaf[2];
			return m > 0 && m < 13 && y > 0 && y < 32768 && d > 0 && d <= (new Date(y, m, 0)).getDate();
		},
		isMail:function(email)
		{
			var re =  /^[-\w.%+]{1,64}@(?:[A-Z0-9-]{1,63}\.){1,125}[A-Z]{2,63}$/i;
      return re.test(email);
		},
		tieneNumero:function(texto)
		{
			let numeros="0123456789";
			for(i=0; i<texto.length; i++){
	      if (numeros.indexOf(texto.charAt(i),0)!=-1){
       		return true;
	      }
   		}
	   	return false;
		},
		tieneLetras:function(texto)
		{
			let letras="abcdefghyjklmnñopqrstuvwxyz";
			texto = texto.toLowerCase();
			for(i=0; i<texto.length; i++){
	      if (letras.indexOf(texto.charAt(i),0)!=-1){
       		return true;
	      }
   		}
   		return false;
		}

	}
})
.factory('$s3Service', ['$recursosVM','s3ConfigService','s3ImagePath',function($recursosVM,s3ConfigService,s3ImagePath){
	return{
		upload:function(file,section,callback,callbackError,numBucket = 1,name = null) {
			try{
				console.log("$recursosVM",$recursosVM);
				console.log("file",file);
				if(!name)
				{
					var name = $recursosVM.getNameFile();
				}
				var urlBucket = "";
				switch(numBucket)
				{
					case 1: urlBucket = s3ImagePath.spoc; break; //Bucket Spoc
					case 2: urlBucket = s3ImagePath.imagePath; break; //Bucket Image
				}
				console.log("Nombre Archivo",name);
				AWS.config.update({ accessKeyId: s3Config.accessKeyId, secretAccessKey: s3Config.secretAccessKey });

				var bucket = new AWS.S3({ params: { Bucket: urlBucket } });
				// var extension=file.name.substring(file.name.lastIndexOf(".")+1);
				// var path=(section+"/"+name+"_"+file.name.replace(/ /g,''));
				var path=(section+"/"+name);

				path = path.normalize();

				var params = { Key: path, ContentType: file.type, Body: file, ServerSideEncryption: 'AES256' ,ACL:'public-read'};
				bucket.putObject(params, function(err, data) {
					if(err) {
						callbackError("Subida:"+err.message);
						return false;
					}else {
						callback(s3Config.url+urlBucket+"/"+path);
					}
				}).on('httpUploadProgress',function(progress) {
					// Log Progress Information
					console.log(Math.round(progress.loaded / progress.total * 100) + '% done');
				});
			}catch(err){
				callbackError(err.message);
				return false;
			}
		},
		uploadBase64:function(file,mimeType,section,callback,callbackError,numBucket = 1,name = null) {
			try{
				if(!name)
				{
					var name = $recursosVM.getNameFile();
				}
				AWS.config.update({ accessKeyId: s3Config.accessKeyId, secretAccessKey: s3Config.secretAccessKey });
				var urlBucket = "";
				switch(numBucket)
				{
					case 1: urlBucket = s3ImagePath.spoc; break; //Bucket Spoc
					case 2: urlBucket = s3ImagePath.imagePath; break; //Bucket Image
				}

				var bucket = new AWS.S3({ params: { Bucket: urlBucket } });
				var path=(section+"/"+name);
				path = path.normalize();

				var byteCharacters = atob(file.replace(/^data:image\/\w+;base64,/, ""));
				var byteNumbers = new Array(byteCharacters.length);
				for (var i = 0; i < byteCharacters.length; i++) {
					byteNumbers[i] = byteCharacters.charCodeAt(i);
				}
				var byteArray = new Uint8Array(byteNumbers);
				var blob = new Blob([byteArray], {type: mimeType});

				var params = { Key: path, ContentType: mimeType, Body: blob, ServerSideEncryption: 'AES256' ,ACL:'public-read'};
				bucket.putObject(params, function(err, data) {
					if(err) {
						callbackError(err.message);
						return false;
					}else {
						callback(s3Config.url+urlBucket+"/"+path);
					}
				}).on('httpUploadProgress',function(progress) {
					// Log Progress Information
					console.log(Math.round(progress.loaded / progress.total * 100) + '% done');
				});
			}catch(err){
				callbackError(err.message);
				return false;
			}
		},
		url2Base64:function(url,callback)
		{
			window.resolveLocalFileSystemURL(url,function(fileEntry){
				fileEntry.file(function(file){
					var F=new FileReader();
					F.onload=function(f){
						if(callback)
							callback(f.target.result);
					};
					F.readAsDataURL(file);
				});
		   });
		}
	}
}])
.factory('$geolocation', ['$rootScope', '$window', '$q', function($rootScope, $window, $q) {

	function supported() {
		return 'geolocation' in $window.navigator;
	}

	var retVal = {
		getCurrentPosition: function(options) {
			var deferred = $q.defer();
			if(supported()) {
				$window.navigator.geolocation.getCurrentPosition(
					function(position) {
						$rootScope.$apply(function() {
							retVal.position.coords = position.coords;
							retVal.position.timestamp = position.timestamp;
							retVal.position.tipo = 1;
							deferred.resolve(position);
						});
					},
					function(error) {
						$.get("https://ipinfo.io/json", function (response) {
							retVal.position.coords = {};
							var position = response.loc.split(",");
							retVal.position.coords.latitude = position[0];
							retVal.position.coords.longitude = position[1];
							retVal.position.tipo = 2;
							console.log(response);
							deferred.resolve(response);
						})
						.fail(function() {
							$rootScope.$apply(function() {
								deferred.reject({error: error});
							});
						});
					}, options);
			} else {
				$.get("https://ipinfo.io/json", function (response) {
					retVal.position.coords = {};
					var position = response.loc.split(",");
					retVal.position.coords.latitude = position[0];
					retVal.position.coords.longitude = position[1];
					retVal.position.tipo = 2;
					console.log(response);
					deferred.resolve(response);
				})
				.fail(function() {
					$rootScope.$apply(function() {
						deferred.reject({error: error});
					});
				});
			}
			return deferred.promise;
		},
		watchPosition: function(options) {
			if(supported()) {
				if(!this.watchId) {
					this.watchId = $window.navigator.geolocation.watchPosition(
						function(position) {
							$rootScope.$apply(function() {
								retVal.position.coords = position.coords;
								retVal.position.timestamp = position.timestamp;
								delete retVal.position.error;
								$rootScope.$broadcast('$geolocation.position.changed', position);
							});
						},
						function(error) {
							$rootScope.$apply(function() {
								retVal.position.error = error;
								delete retVal.position.coords;
								delete retVal.position.timestamp;
								$rootScope.$broadcast('$geolocation.position.error', error);
							});
						}, options);
				}
			} else {
				retVal.position = {
					error: {
						code: 2,
						message: 'This web browser does not support HTML5 Geolocation'
					}
				};
			}
		},

		clearWatch: function() {
			if(this.watchId) {
				$window.navigator.geolocation.clearWatch(this.watchId);
				delete this.watchId;
			}
		},

		position: {}
	};

	return retVal;
}])
.factory('$modalVM', ['$rootScope','$sce', function($rootScope,$sce) {

	return{
		notification:function(data) {
			$rootScope.modalNotification = data;
			var params = {};
			if($rootScope.modalNotification.blockModal)
				params = {backdrop: 'static', keyboard: false, closeOnEscape: false };
			if(!$rootScope.modalNotification.textButtonAcept)
				$rootScope.modalNotification.textButtonAcept ="ACEPTAR";

			if($rootScope.modalNotification.paramAcept)
			{
				var parametros = "";
				$.each($rootScope.modalNotification.paramAcept,function(index,value){
					parametros+=value;
					if((index+1) != $rootScope.modalNotification.paramAcept.length)
						parametros+=",";
				});
				$rootScope.modalNotification.functionParamAcept = "modalNotification.functionAcept("+parametros+")";
			}

			if($rootScope.modalNotification.onEventModal)
			{
				$('#modalNotification').on($rootScope.modalNotification.onEventModal, function() {
						$rootScope.modalNotification.onFunctionModal();
				});
			}

			if (!$rootScope.$$phase)$rootScope.$apply();

			if(params)
				$("#modalNotification").modal(params);
			else
				$("#modalNotification").modal("show");
		},
		confirm:function(data) {
			$rootScope.modalConfirm = data;
			var params = {};
			if($rootScope.modalConfirm.blockModal)
				params = {backdrop: 'static', keyboard: false, closeOnEscape: false };

			if(!$rootScope.modalConfirm.textButtonAcept)
				$rootScope.modalConfirm.textButtonAcept = "ACEPTAR";

			if(!$rootScope.modalConfirm.textButtonCancel)
				$rootScope.modalConfirm.textButtonCancel = "CANCELAR";

			if($rootScope.modalConfirm.paramAcept)
			{
				var parametros = "";
				$.each($rootScope.modalConfirm.paramAcept,function(index,value){
					parametros+=value;
					if((index+1) != $rootScope.modalConfirm.paramAcept.length)
						parametros+=",";
				});
				$rootScope.modalConfirm.functionParamAcept = "modalConfirm.functionAcept("+parametros+")";
			}

			if($rootScope.modalConfirm.paramCancel)
			{
				var parametros = "";
				$.each($rootScope.modalConfirm.paramCancel,function(index,value){
					parametros+=value;
					if((index+1) != $rootScope.modalConfirm.paramCancel.length)
						parametros+=",";
				});
				$rootScope.modalConfirm.functionParamCancel = "modalConfirm.functionCancel("+parametros+")";
			}

			if($rootScope.modalConfirm.onEventModal)
			{
				$('#modalConfirm').on($rootScope.modalConfirm.onEventModal, function() {
						$rootScope.modalConfirm.onFunctionModal();
				});
			}

			if (!$rootScope.$$phase)$rootScope.$apply();

			if(params)
				$("#modalConfirm").modal(params);
			else
				$("#modalConfirm").modal("show");
		},
		html:function(data) {
			$rootScope.modalHTML = data;
			var params = {};
			if($rootScope.modalHTML.blockModal)
				params = {backdrop: 'static', keyboard: false, closeOnEscape: false };
			var contentModal = angular.element("#"+$rootScope.modalHTML.idContent).html();
			contentModal = contentModal.replaceAll("ng-repeat","ng-repeat-empty");
			$rootScope.modalHTML.contectModalHTML = contentModal;

			if(!$rootScope.modalHTML.textButtonAcept)
				$rootScope.modalHTML.textButtonAcept = "ACEPTAR";

			if(!$rootScope.modalHTML.disabledAcept)
				$rootScope.modalHTML.disabledAcept = "false";

			if(!$rootScope.modalHTML.textButtonCancel)
				$rootScope.modalHTML.textButtonCancel = "CANCELAR";

			if($rootScope.modalHTML.paramAcept)
			{
				var parametros = "";
				$.each($rootScope.modalHTML.paramAcept,function(index,value){
					parametros+=value;
					if((index+1) != $rootScope.modalHTML.paramAcept.length)
						parametros+=",";
				});
				$rootScope.modalHTML.functionParamAcept = "modalHTML.functionAcept("+parametros+")";
			}

			if($rootScope.modalHTML.paramCancel)
			{
				var parametros = "";
				$.each($rootScope.modalHTML.paramCancel,function(index,value){
					parametros+=value;
					if((index+1) != $rootScope.modalHTML.paramCancel.length)
						parametros+=",";
				});
				$rootScope.modalHTML.functionParamCancel = "modalHTML.functionCancel("+parametros+")";
			}

			if (!$rootScope.$$phase)$rootScope.$apply();

			if($rootScope.modalHTML.onEventModal)
			{
				$('#modalHTML').on($rootScope.modalHTML.onEventModal, function() {
						$rootScope.modalHTML.onFunctionModal();
				});
			}

			if(params)
				$("#modalHTML").modal(params);
			else
				$("#modalHTML").modal("show");
		},
		footer:function(data) {
			$rootScope.modalFooter = data;
			var contentModal = angular.element("#"+$rootScope.modalFooter.idContent).html();
			contentModal = contentModal.replaceAll("ng-repeat","ng-repeat-empty");
			$rootScope.modalFooter.contectModalFooter = contentModal;

			if (!$rootScope.$$phase)$rootScope.$apply();

			$("#modalFooter").modal({backdrop: 'static', keyboard: false});
		},
		close:function(tipo) {
			switch(tipo)
			{
				case 1: $("#modalNotification").modal("hide"); break;
				case 2: $("#modalConfirm").modal("hide"); break;
				case 3: $("#modalHTML").modal("hide"); break;
				case 4: $("#modalFooter").modal("hide"); break;
			}
		}
	};
}]);
