'use strict';
angular.module('app.constantVM', [])
.constant('s3ConfigService',(function(){
	switch(ambienteFlag)
	{
		case 1: return{
					accessKeyId: "YOUR_AWS_ACCESS_KEY_ID",
					secretAccessKey: "YOUR_AWS_SECRET_ACCESS_KEY",
					bucket: "desa-content-spoc",
					url: "https://s3.amazonaws.com/",
					urlRetos: "https://s3.amazonaws.com/"
				};
				break;
		case 2: return{
					accessKeyId: "YOUR_AWS_ACCESS_KEY_ID",
					secretAccessKey: "YOUR_AWS_SECRET_ACCESS_KEY",
					bucket: "desa-content-spoc",
					url: "https://s3.amazonaws.com/",
					urlRetos: "https://s3.amazonaws.com/"
				};
				break;
		case 3: return{
				};
				break;
	}
})());
app.constant('mapService',(function(){
	switch(ambienteFlag)
	{
		case 1: return{
					key: "AIzaSyDxsd5VLVbv1tdl5yGGtbD3c4eYn4bXUgE"
				};
				break;
		case 2: return{
					key: "AIzaSyAd2qBy6HVTHyGB9_flFW_kf3UUrO45Xns"
				};
				break;
		case 3: return{
					key: "AIzaSyCuHhzK4mId8bg3DhUZVf38a2YyW_im0DU",
				};
				break;
	}
})());
app.constant('s3ImagePath',(function(){
	switch(ambienteFlag)
	{
		case 1: return{
			spoc: "desa-content-spoc",
			imagePath: "qa-images-vmtechmex.net",
			retosPath: "desa-content-spoc"
		};
		break;
		case 2: return{
			spoc: "desa-content-spoc",
	    imagePath: "qa-images-vmtechmex.net",
			retosPath: "desa-content-spoc"
		};
		break;
		case 3: return{
			spoc: "content-spoc",
	    imagePath: "prod-images-vmtechmex.net",
			retosPath: "prod-content-spoc.vmtechmex.net"
		};
		break;
	}
})());

app.constant('configAnalytics',(function(){
	switch(ambienteFlag)
	{
		case 1: return{
					facebook:false,
					fabric:false
				};
				break;
		case 2: return{
					facebook:false,
					fabric:false
				};
				break;
		case 3: return{
					facebook:false,
					fabric:false,
					fabricVentaDetalle:false,
					fabricContentViewTipoPago:false
				};
				break;
	}
})());
