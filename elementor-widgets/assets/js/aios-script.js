( function ( $ ) {
	'use strict';

	function initSlider( $scope ) {
		var $slider = $scope.find( '.aios-slider-widget' );
		if ( ! $slider.length || $slider.data( 'mbs-ready' ) ) {
			return;
		}

		var $container = $slider.find( '.aios-slider-continer' );
		var settings = $slider.data( 'settings' );

		if ( ! $container.length || ! settings || ! window.elementorFrontend || ! window.elementorFrontend.utils || ! window.elementorFrontend.utils.swiper ) {
			return;
		}

		$slider.data( 'mbs-ready', true );

		var Swiper = window.elementorFrontend.utils.swiper;

		( async function () {
			try {
				var swiper = await new Swiper( $container, settings );

				// Make the arrow buttons work with Enter and Space.
				$slider.find( '.aios-button-next, .aios-button-prev' ).on( 'keydown', function ( event ) {
					if ( event.key !== 'Enter' && event.key !== ' ' && event.keyCode !== 13 && event.keyCode !== 32 ) {
						return;
					}
					event.preventDefault();
					if ( $( this ).hasClass( 'aios-button-next' ) ) {
						swiper.slideNext();
					} else {
						swiper.slidePrev();
					}
				} );

				if ( settings.pauseOnHover && swiper && swiper.autoplay && swiper.autoplay.stop ) {
					$container.on( 'mouseenter', function () {
						swiper.autoplay.stop();
					} );
					$container.on( 'mouseleave', function () {
						swiper.autoplay.start();
					} );
				}
			} catch ( error ) {
				$slider.removeData( 'mbs-ready' );
			}
		} )();
	}

	$( window ).on( 'elementor/frontend/init', function () {
		if ( ! window.elementorFrontend || ! window.elementorFrontend.hooks ) {
			return;
		}
		window.elementorFrontend.hooks.addAction( 'frontend/element_ready/mbs-slider.default', initSlider );
	} );
} )( jQuery );
