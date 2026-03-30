app.controller('menuNegocioController', function($scope, $location, $rootScope,$http,$modalVM){

    $rootScope.direccion = $location.path();
    $rootScope.backHeader=function(){
    window.location = "#mi-negocio-mosaico";
    }
    /**
         * Habilita la rotación únicamente en dispositivos ios.
         * Return true para habilitar o Return false para deshabilitar.
         */
    window.shouldRotateToOrientation = function(degrees) {
        return true;
    };
    
    //Hide Sidebar
	$(".sidebar-right").removeClass("sidebar-open");
    
    document.addEventListener("deviceready", function(){
        $scope.downloadSalesInventory(true);
        

        dev_width = screen.width;
        dev_height = screen.height;
        var parent_container_height = dev_height - 80;
        $(".general-container").height(parent_container_height);
        $(".general-container").css("overflow", "scroll");
        window.addEventListener("orientationchange", function orientationChange(e) {
                var orientation = "portrait";

                if(window.orientation == -90 || window.orientation == 90){
                orientation = "landscape";
                }

                $(".general-container").height(dev_height - 80);

        }, true);
        
        
    }, false);

});