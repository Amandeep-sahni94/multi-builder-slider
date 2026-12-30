( function () {
	'use strict';

	var SELECTOR = '.wp-block-all-in-one-slider-all-in-one-slider-block .swiper-container';

	function getMaxSlidesPerView( settings ) {
		var max = parseInt( settings.slidesPerView, 10 ) || 1;
		if ( settings.breakpoints && typeof settings.breakpoints === 'object' ) {
			Object.keys( settings.breakpoints ).forEach( function ( breakpoint ) {
				var bp = settings.breakpoints[ breakpoint ];
				if ( bp && bp.slidesPerView ) {
					var value = parseInt( bp.slidesPerView, 10 );
					if ( ! isNaN( value ) && value > max ) {
						max = value;
					}
				}
			} );
		}
		return max;
	}

	function initSlider( el ) {
		if ( ! el || el.swiper || typeof window.Swiper !== 'function' ) {
			return;
		}

		var settings = {};
		try {
			settings = el.dataset.settings ? JSON.parse( el.dataset.settings ) : {};
		} catch ( e ) {
			settings = {};
		}

		if ( ! settings || typeof settings !== 'object' ) {
			settings = {};
		}

		var slideCount = el.querySelectorAll( '.swiper-slide' ).length;
		if ( slideCount <= 1 ) {
			settings.loop = false;
		} else if ( settings.loop && slideCount <= getMaxSlidesPerView( settings ) ) {
			settings.loop = false;
		}

		// Keyboard and accessibility support are always on and do not change saved markup.
		if ( ! settings.keyboard ) {
			settings.keyboard = { enabled: true, onlyInViewport: true };
		}
		if ( typeof settings.a11y === 'undefined' ) {
			settings.a11y = { enabled: true };
		}
		if ( settings.pauseOnHover && settings.autoplay && typeof settings.autoplay === 'object' ) {
			settings.autoplay = Object.assign( {}, settings.autoplay, { pauseOnMouseEnter: true } );
		}

		new window.Swiper( el, settings );
	}

	function initSliders( root ) {
		var scope = root && root.querySelectorAll ? root : document;
		var sliders = [];
		if ( scope.matches && scope.matches( SELECTOR ) ) {
			sliders.push( scope );
		}
		Array.prototype.push.apply( sliders, scope.querySelectorAll( SELECTOR ) );
		sliders.forEach( initSlider );
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', function () {
			initSliders( document );
		} );
	} else {
		initSliders( document );
	}

	// Re-initialize sliders injected after page load (AJAX, dynamic blocks, etc.).
	if ( typeof window.MutationObserver === 'function' && document.body ) {
		var scheduled = false;
		var observer = new window.MutationObserver( function ( mutations ) {
			if ( scheduled ) {
				return;
			}
			for ( var i = 0; i < mutations.length; i++ ) {
				if ( mutations[ i ].addedNodes.length ) {
					scheduled = true;
					window.requestAnimationFrame( function () {
						scheduled = false;
						initSliders( document );
					} );
					return;
				}
			}
		} );
		observer.observe( document.body, { childList: true, subtree: true } );
	}

	window.multiBuilderSliderInit = initSliders;
} )();
