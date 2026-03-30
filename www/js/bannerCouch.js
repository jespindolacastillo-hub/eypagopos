//Constructor
function DocumentosCouch() {
}

DocumentosCouch.banners = [];
DocumentosCouch.notificaciones = [];
DocumentosCouch.ultimoNoVistas = 0;

DocumentosCouch.esPublicidad = function (id) {
	var patron = new RegExp('^DVPSD01_', 'i');
	if (patron.test(id)) {
		return true;
	}
	return false;
};

DocumentosCouch.esBanner = function (documento) {
	if (documento.rPubTyId == 1) {
		return true;
	}
	return false;
};

DocumentosCouch.enVigencia = function (documento) {
	var inicio = new Date(documento.srtDte);
	var fin = new Date(documento.endDte);
	var hoy = new Date();

	console.log("enVigencia");
	console.log("enVigencia inicio", inicio);
	console.log("enVigencia fin", fin);
	console.log("enVigencia hoy", hoy);

	if (hoy >= inicio && hoy <= fin) {
		return !documento.showOffer;
		//return true;
	}

	return false;
};

DocumentosCouch.guardarImagenDocumentoBanner = function (documento) {
	var onError = function () {
		DocumentosCouch.downloadImage(documento.rsc[0].path);
	};
	var onSuccess = function (fileEntry) {
		DocumentosCouch.banners.push(fileEntry.toURL());
		DocumentosCouch.actualizarCarruselBanners();
	};
	window.resolveLocalFileSystemURL(cordova.file.dataDirectory + documento.rsc[0].path, onSuccess, onError);
};

DocumentosCouch.downloadImage = function (url) {
	try {
		AWS.config.update({ accessKeyId: "YOUR_AWS_ACCESS_KEY_ID", secretAccessKey: "YOUR_AWS_SECRET_ACCESS_KEY" });
		var s3 = new AWS.S3();
		var params = { Bucket: 'content-spoc', Key: url };
		var src = s3.getSignedUrl('getObject', params);
		//console.log('The URL is', url);

		var fileTransfer = new FileTransfer();
		fileTransfer.download(src, cordova.file.dataDirectory + url,
			function (entry) {
				// if($location.path() == "/inventario"){
				// 	console.log("Cambiando URLs");
				// 	$("#img_product_modal").attr("src",storeImages + url);
				// 	$scope.producto.path = storeImages + url;
				// }
				console.log("Imagen guardada en: ", cordova.file.dataDirectory + url);
			},
			function (err) {
				console.log("No se guardo imagen: " + err);
			});
	} catch (err) {
		console.log("la imagen no existe: " + url);
		// console.log(err.message);
	}
};



DocumentosCouch.actualizarCarruselBanners = function () {
	if (DocumentosCouch.banners.length > 0) {
		var html = '<div id="carousel-example-generic2" class="carousel slide" data-ride="carousel"><div class="carousel-inner" role="listbox">';
		for (var i = 0; i < DocumentosCouch.banners.length; i++) {
			if (i == 0) {
				html += '<div class="item active">';
			} else {
				html += '<div class="item">';
			}
			html += '<img class="img-responsive center-block  banner_img" src="' + DocumentosCouch.banners[i] + '" alt="">';
			html += '</div>';
		}
		html += '</div></div>';
		$('#bannersSpoc').empty();
		$('#bannersSpoc').append(html);
		$('#carousel-example-generic2').carousel();
	}
};

DocumentosCouch.actualizar = function () {
	console.log("actualizarBanners");
};

DocumentosCouch.obtenerDocumentos = function (publicitiesView, notificationsView) {


	DocumentosCouch.banners = [];
	for (var i = 0; i < publicitiesView.length; i++) {
		documento = publicitiesView[i];

		var url = "file:///sdcard/virtualmarket/" + documento.rsc[0].path;
		console.log("banner url", url);

		DocumentosCouch.banners.push(url);////QUITADA PARA QUITAR LIGAS ROTAS
	}
	DocumentosCouch.actualizarCarruselBanners();////
};

function cargarNotificacionesFireBase(notificationsView) {
	console.log("Notificacion:" + notificationsView);
	var notificaciones = [];
	for (var i = 0; i < notificationsView.length; i++) {
		var documento = notificationsView[i];

		//QUITAR TIPO 2
		var msgType = documento.msgType;//.substring(documento.msgType.indexOf('_')+1);
		if (msgType == "2") {
			continue;
		}

		DocumentosCouch.agregarNotificacion(notificaciones, documento);
	}
	DocumentosCouch.notificaciones = notificaciones.reverse();
	var total = 0;
	for (var notificationIndex = 0; notificationIndex < DocumentosCouch.notificaciones.length; notificationIndex++) {
		if (!DocumentosCouch.notificaciones[notificationIndex].reviewed)
			total++;
	}
	if (total > 0 && DocumentosCouch.ultimoNoVistas < total) {
		var htmlModal = "";
		if (total == 1) {
			htmlModal = DocumentosCouch.htmlNotificacion(DocumentosCouch.notificaciones[0], "notificacionNoVista", 0);
			$("#botonNotificacionesModal").text("Visto");
		} else {
			htmlModal = "Existen " + total + " notificaciones nuevas <br /> ";
			$("#botonNotificacionesModal").text("Ver");
			//<button type='button' class='btn btn-default' onClick='window.location.href=\"#/notificaciones\"'>Ver</button>
		}
		DocumentosCouch.mostrarModalNuevasNotificaciones(htmlModal);
	}
	DocumentosCouch.ultimoNoVistas = 0;//total;
}

//
DocumentosCouch.esNotificacion = function (id) {
	var patron = new RegExp('^DVNotification_', 'i');
	if (patron.test(id)) {
		return true;
	}
	return false;
};

DocumentosCouch.agregarNotificacion = function (notificaciones, documento) {
	//DIFERENCIAR
	var msgType = documento.msgType;//.substring(documento.msgType.indexOf('_')+1);
	var tipo = "enlace";
	switch (msgType + "") {
		case "1"://Sin actividad
			tipo = "texto";
			break;
		case "3"://A modulo
			tipo = "modulo";
			break;
		case "4"://A url
			var patronImagenes = /^.*\.(jpg|jpeg|png)$/i;
			var patronVideos = /^.*\.(mp4)$/i;
			var urlTest = documento.url.split("?");

			if (patronImagenes.test(urlTest[0])) {
				tipo = "imagenes";
			} else if (patronVideos.test(urlTest[0])) {
				tipo = "videos";
			} else {
			}
			break;
		default:
			break;
	}
	documento.tipo = tipo;
	notificaciones.push(documento);
};

DocumentosCouch.actualizarTablaNotificaciones = function (notificaciones) {
	var html = '';
	for (var i = 0; i < notificaciones.length; i++) {
		html += DocumentosCouch.htmlNotificacion(notificaciones[i], i);//TOD CAMBIARLA
		//Funcion para marcar las notificaciones como recibidas.
		DocumentosCouch.recibiNotificacion(i);
	}
	$("#notificacionesDiv").empty();
	$("#notificacionesDiv").append(html);

	$(".notificacion").click(function () {
		var id = $(this).prop("id");
		id = id.substring(12);
		$(this).removeClass("novisto");
		$(this).addClass("visto");
		DocumentosCouch.marcarVistoNotificacion(id);
	});

	$(".notificacion.imagenes,.notificacion.videos").click(function () {
		var id = $(this).prop("id");
		id = id.substring(12);
		$("#botonNotificacionesModal").text("Visto");
		DocumentosCouch.mostrarModalNotificacion(id);
	});
	$(".notificacion.modulo").click(function () {
		var id = $(this).prop("id");
		id = id.substring(12);
		var modulo = DocumentosCouch.moduloNotificacion(id);
		window.location.href = modulo;
	});
	$(".notificacion.enlace").click(function () {
		var id = $(this).prop("id");
		id = id.substring(12);
		window.open(DocumentosCouch.notificaciones[id].url, '_system');
	});

};

DocumentosCouch.htmlNotificacion = function (notificacion, index, mostrarImagen) {
	var clase = "novisto";
	if (notificacion.reviewed) {
		clase = "visto";
	}

	var tipo = notificacion.tipo;

	var src;
	src = "img/" + varProyect + "/notificaciones/" + notificacion.tipo + "_" + clase + ".svg";
	if (tipo == "modulo") {
		src = "img/" + varProyect + "/notificaciones/enlace_" + clase + ".svg";
	}
	if ((tipo == "imagenes" || tipo == "videos") && (mostrarImagen == 0)) {
		src = notificacion.url;
	}
	var aux = notificacion.date;
	aux = aux.replace(/-/, "");
	notificacion.date = aux;
	var fecha = notificacion.date.substring(6, 8) + "/" + notificacion.date.substring(4, 6) + "/" + notificacion.date.substring(0, 4);

	html = '<div id="notificacion' + index + '" class="notificacion ' + clase + ' ' + tipo + '" >';
	html += '	<p class="notificacionFecha"><img src="img/' + varProyect + '/notificaciones/notificaciones_fecha.svg" style="height:1.5em;margin-bottom:.5em;"/> ' + fecha + '</p>';
	if (tipo == "imagenes" && (mostrarImagen == 0)) {
		html += ' <img src="' + src + '" style="width:100%" />';
	}
	else if (tipo == "videos" && (mostrarImagen == 0)) {
		src = src.replace("https://", "http://");
		html += ' <video controls style="width:100%"><source src="' + src + '" type="video/mp4"></video>';
	}
	else {
		html += '	<img class="notificacionImg" src="' + src + '" />';
	}
	if (tipo == "enlace") {
		var action = "window.open('" + notificacion.url + "', '_system');"
		var style = 'style="border-bottom: medium solid #147bbb; color:#147bbb; font-size:15px; font-weight: bold;"';
		html += '<a href="#" onclick="' + action + '" ' + style + '>' + notificacion.msg + '</a>';
	}
	else {
		html += '	<p class="notificacionTxt">' + notificacion.msg + '</p>';
	}
	html += '	<div style="clear:both"></div>';
	html += '</div>';
	return html;
};

DocumentosCouch.moduloNotificacion = function (index) {
	var notificacion = DocumentosCouch.notificaciones[index];
	var pachete = notificacion.url;
	var modulo;
	//console.log();//window.location.href="#/sales";
	switch (pachete) {
		case "com.ultimate.maxi.pedidos.virtualmarket.MenuVentasActivity":
			modulo = "#/home";
			break;
		case "com.ultimate.maxi.pedidos.virtualmarket.VentasReloadedActivity":
			modulo = "#/sales";
			break;
		case "com.ultimate.maxi.pedidos.virtualmarket.InventariosActivity":
			modulo = "#/inventario";
			break;
		case "com.ultimate.maxi.pedidos.virtualmarket.TelcelActivity":
			modulo = "#/sales";//TA
			break;
		case "com.ultimate.maxi.pedidos.virtualmarket.TiempoAireActivity":
			modulo = "#/sales";//TA
			break;
		case "com.ultimate.maxi.pedidos.virtualmarket.MiNegocioActivity":
			modulo = "#/mi-negocio";
			break;
		case "com.ultimate.maxi.pedidos.virtualmarket.ventas.WebviewSocial":
			modulo = "#/red-vm";
			break;
		default:
			modulo = "#/home";
			break;
	}
	return modulo;
};

DocumentosCouch.modalNotificacion = function (url) {
	var patronImagenes = /^.*\.(jpg|jpeg|png)$/i;
	var patronVideos = /^.*\.(mp4)$/i;
	var urlTest = url.split("?");

	if (patronImagenes.test(urlTest[0])) {
		return '<img src="' + url + '" style="width:100%" />';
	}
	if (patronVideos.test(urlTest[0])) {
		url = url.replace("https://", "http://");
		return '<video controls style="width:100%"><source src="' + url + '" type="video/mp4"></video>';
	}
	return '<iframe src="' + url + '" id="modalIframe"></iframe>';
};

DocumentosCouch.marcarVistoNotificacion = function (index) {
	console.log("marcarVistoNotificacion");
	var notificacion = DocumentosCouch.notificaciones[index];
	console.log("notificio n con ", DocumentosCouch.notificaciones[index]);
	idNotificationFB = DocumentosCouch.notificaciones[index].id;
	delete DocumentosCouch.notificaciones[index].idNotification;
	var objectUpdated = DocumentosCouch.notificaciones[index];
	objectUpdated.reviewed = true;

	firebase.database().ref("Tiendas/" + idTienda + "/notificaciones/" + idNotificationFB).set(objectUpdated);
};

DocumentosCouch.mostrarModalNotificacion = function (index) {
	var notificacion = DocumentosCouch.notificaciones[index];
	var htmlModal = DocumentosCouch.modalNotificacion(notificacion.url);
	$("#cuerpoModalNotificaciones").empty();
	$("#cuerpoModalNotificaciones").append(htmlModal);

	$('iframe#modalIframe').load(function () {
		this.style.height = this.contentWindow.outerHeight + 'px';
	});

	DocumentosCouch.mostrarModalNotificacionTerminarSplash();
};

DocumentosCouch.mostrarModalNuevasNotificaciones = function (html) {
	$("#cuerpoModalNotificaciones").empty();
	$("#cuerpoModalNotificaciones").append(html);

	DocumentosCouch.mostrarModalNotificacionTerminarSplash();
};

DocumentosCouch.mostrarModalNotificacionTerminarSplash = function () {
	if (window.location.hash == "#/" || typeof idTienda == "undefined" || idTienda == null) {
		setTimeout(DocumentosCouch.mostrarModalNotificacionTerminarSplash, 5000);
	} else {
		$('#modalNotificaciones').modal('show').on('hidden.bs.modal', function () {
			$("#cuerpoModalNotificaciones").empty();
		});//TODO oncloseempty
	}
};

/**
* Funcion para marcar una notificacion como recibida y enviar evento a fabric
*
* @author oreyes@virtualmarket.mx
* @since 20/09/2017
*/
DocumentosCouch.recibiNotificacion = function (index) {
	console.log("recibiNotificacion");
	var notificacion = DocumentosCouch.notificaciones[index];
	console.log("notificio n con ", DocumentosCouch.notificaciones[index]);
	if (!notificacion.received) {
		var idNotificationFB = DocumentosCouch.notificaciones[index].idNotification;
		delete DocumentosCouch.notificaciones[index].idNotification;
		var objectUpdated = DocumentosCouch.notificaciones[index];
		objectUpdated.received = true;
		firebase.database().ref("Tiendas/" + idTienda + "/notificaciones/" + idNotificationFB).set(objectUpdated);
	}

};
