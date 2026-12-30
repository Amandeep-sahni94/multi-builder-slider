( function ( wp ) {
	'use strict';

	if ( ! wp || ! wp.blocks || ! wp.element ) {
		return;
	}

	var el = wp.element.createElement;
	var Fragment = wp.element.Fragment;
	var useEffect = wp.element.useEffect;
	var useRef = wp.element.useRef;
	var useState = wp.element.useState;
	var __ = wp.i18n.__;
	var TD = 'multi-builder-slider';

	var components = wp.components;
	var blockEditor = wp.blockEditor;

	var TabPanel = components.TabPanel;
	var PanelBody = components.PanelBody;
	var PanelRow = components.PanelRow;
	var TextControl = components.TextControl;
	var TextareaControl = components.TextareaControl;
	var ToggleControl = components.ToggleControl;
	var RangeControl = components.RangeControl;
	var SelectControl = components.SelectControl;
	var Button = components.Button;
	var ButtonGroup = components.ButtonGroup;
	var ToggleGroupControl = components.__experimentalToggleGroupControl || components.ToggleGroupControl;
	var ToggleGroupControlOptionIcon = components.__experimentalToggleGroupControlOptionIcon || components.ToggleGroupControlOptionIcon;

	var InspectorControls = blockEditor.InspectorControls;
	var MediaUpload = blockEditor.MediaUpload;
	var useBlockProps = blockEditor.useBlockProps;
	var ColorPaletteControl = blockEditor.ColorPaletteControl || components.ColorPalette;
	var FontSizePicker = blockEditor.FontSizePicker || components.FontSizePicker;

	var sliderData = window.multiBuilderSliderData || {};
	var designPresets = sliderData.presets || {};
	var defaultSlideImages = sliderData.defaultSlideImages || [];
	var placeholderImage = sliderData.placeholderImage || '';
	var postTypes = sliderData.postTypes || [ { label: 'Posts', value: 'post' } ];
	var legacyPlaceholderImage = placeholderImage.replace( /images\/placeholder-image\.webp$/, 'build/images/placeholder-image.aadba29c.webp' );
	var LEGACY_PLACEHOLDER_PATTERN = /\/build\/images\/placeholder-image\.aadba29c\.webp(?:\?.*)?$/i;

	function getDesignTemplateClass( attributes ) {
		var key = attributes && attributes.designTemplate;
		return key && Object.prototype.hasOwnProperty.call( designPresets, key ) ? 'mbs-template-' + key : '';
	}

	function safeColor( color ) {
		if ( typeof color !== 'string' || ! color.trim() ) {
			return '#000';
		}
		return /^[#a-zA-Z0-9(),.%\s\/-]+$/.test( color.trim() ) ? color : '#000';
	}

	function safeUrl( url ) {
		if ( typeof url !== 'string' ) {
			return '';
		}
		var trimmed = url.trim();
		if ( ! trimmed ) {
			return '';
		}
		if ( /^\s*(javascript|vbscript|data)\s*:/i.test( trimmed ) ) {
			return '';
		}
		return trimmed;
	}

	function svgIcon( viewBox, inner ) {
		return el( 'svg', {
			viewBox: viewBox,
			xmlns: 'http://www.w3.org/2000/svg',
			dangerouslySetInnerHTML: { __html: inner },
		} );
	}

	function MainIcons() {
		return el(
			'svg',
			{
				xmlns: 'http://www.w3.org/2000/svg',
				width: 60,
				height: 60,
				fill: '#000',
				viewBox: '0 0 60 60',
			},
			el( 'path', {
				d: 'M55.543 34.8c-.343 0-.6-.086-.857-.343a1.243 1.243 0 010-1.8l2.057-2.143L54.77 27.6c-.428-.6-.257-1.371.343-1.8.6-.429 1.372-.257 1.8.343L60 30.77l-3.514 3.686c-.257.172-.6.343-.943.343zM4.457 34.8c-.343 0-.686-.171-.943-.429L0 30.686l3.086-4.629c.428-.6 1.2-.771 1.8-.343.6.429.771 1.2.343 1.8L3.257 30.43 5.4 32.57a1.243 1.243 0 010 1.8c-.343.258-.6.429-.943.429zM45.429 55.886H14.657C11.571 55.886 9 53.314 9 50.229V9.77c0-3.085 2.571-5.657 5.657-5.657H45.43c3.085 0 5.657 2.572 5.657 5.657V50.23c0 3.085-2.572 5.657-5.657 5.657zm-30.772-49.2a3.073 3.073 0 00-3.086 3.085V50.23a3.073 3.073 0 003.086 3.085H45.43a3.073 3.073 0 003.085-3.085V9.77a3.073 3.073 0 00-3.085-3.085H14.657z',
			} ),
			el( 'path', {
				d: 'M28.457 46.114L19.714 35.4l-8.4 10.629L9.257 44.4l10.457-13.029 9 10.972 20.229-19.029 1.8 1.886-22.286 20.914zM37.971 22.371a4.207 4.207 0 01-4.2-4.2c0-2.314 1.886-4.2 4.2-4.2 2.315 0 4.2 1.886 4.2 4.2.086 2.315-1.885 4.2-4.2 4.2zm0-6c-1.028 0-1.8.858-1.8 1.8 0 1.029.858 1.8 1.8 1.8.943 0 1.8-.857 1.8-1.8.086-1.028-.771-1.8-1.8-1.8z',
			} )
		);
	}

	function Icons( color ) {
    return {
        'arrow1': {
            next: `
        <svg class="bdt-arrow-icon" xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 32 32">
          <g fill="none" stroke="${color}" stroke-width="1.5" stroke-linejoin="round" stroke-miterlimit="10">
            <circle  cx="16" cy="16" r="15.12"></circle>
            <path class="bdt-arrow-icon--arrow" d="M16.14 9.93L22.21 16l-6.07 6.07M8.23 16h13.98"></path>
          </g>
        </svg>
      `,
      prev: `
      <svg class="bdt-arrow-icon" xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 32 32" transform="rotate(180)">
        <g fill="none" stroke="${color}" stroke-width="1.5" stroke-linejoin="round" stroke-miterlimit="10">
          <circle  cx="16" cy="16" r="15.12"></circle>
          <path class="bdt-arrow-icon--arrow" d="M16.14 9.93L22.21 16l-6.07 6.07M8.23 16h13.98"></path>
        </g>
      </svg>
    `
    },
        'arrow2': {
            next: `
    <svg class="bdt-arrow-icon" fill="${color}" height="28px" width="28px" version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" 
	 viewBox="0 0 512 512" xml:space="preserve">
<g>
                        <g>
                            <path d="M441.773,240.915L207.106,6.248C203.106,2.248,197.679,0,192.021,0H85.355C66.349,0,56.831,22.979,70.27,36.418
                                L289.852,256L70.27,475.582C56.831,489.021,66.349,512,85.355,512h106.667c5.658,0,11.084-2.248,15.085-6.248l234.667-234.667
                                C450.104,262.754,450.104,249.246,441.773,240.915z M183.185,469.333h-46.327l198.248-198.248c8.331-8.331,8.331-21.839,0-30.17
                                L136.858,42.667h46.327L396.518,256L183.185,469.333z"/>
                        </g>
                    </g>
</svg>
      `,
      prev: `
      <svg class="bdt-arrow-icon" fill="${color}" height="28px" width="28px" version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" 
       viewBox="0 0 512 512" xml:space="preserve" transform="rotate(180)">
  <g>
                          <g>
                              <path d="M441.773,240.915L207.106,6.248C203.106,2.248,197.679,0,192.021,0H85.355C66.349,0,56.831,22.979,70.27,36.418
                                  L289.852,256L70.27,475.582C56.831,489.021,66.349,512,85.355,512h106.667c5.658,0,11.084-2.248,15.085-6.248l234.667-234.667
                                  C450.104,262.754,450.104,249.246,441.773,240.915z M183.185,469.333h-46.327l198.248-198.248c8.331-8.331,8.331-21.839,0-30.17
                                  L136.858,42.667h46.327L396.518,256L183.185,469.333z"/>
                          </g>
                      </g>
  </svg>
        `
    },
        'arrow3': {
            next: `
      <svg class="bdt-arrow-icon" fill="${color}" height="28px" width="28px" version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" 
       viewBox="0 0 512 512" xml:space="preserve">
<g>
                            <g>
                                <path d="M256,0C114.51,0,0,114.496,0,256c0,141.49,114.496,256,256,256c141.49,0,256-114.496,256-256C512,114.51,397.504,0,256,0z
                                    M256,478.39c-122.626,0-222.39-99.764-222.39-222.39S133.374,33.61,256,33.61S478.39,133.374,478.39,256
                                    S378.626,478.39,256,478.39z"/>
                            </g>
                        </g>
                        <g>
                            <g>
                                <path d="M359.974,218.832l-86.716-86.72c-20.542-20.543-53.794-20.545-74.339,0c-20.544,20.543-20.545,53.794,0,74.339
                                    L248.468,256l-49.549,49.549c-20.543,20.542-20.545,53.794,0,74.339c20.54,20.542,53.795,20.546,74.337,0l86.717-86.717
                                    c9.929-9.927,15.396-23.128,15.396-37.169S369.903,228.76,359.974,218.832z M336.209,269.403l-86.718,86.718
                                    c-7.407,7.407-19.398,7.408-26.806,0c-7.408-7.409-7.408-19.397,0-26.807l61.432-61.432c6.563-6.563,6.563-17.203,0-23.766
                                    l-61.432-61.432c-7.408-7.409-7.408-19.397,0-26.807c7.408-7.408,19.398-7.408,26.805,0l86.717,86.717
                                    C343.599,249.987,343.599,262.013,336.209,269.403z"/>
                            </g>
                        </g>
  </svg>
        `,
        prev: `
        <svg class="bdt-arrow-icon" fill="${color}" height="28px" width="28px" version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" 
         viewBox="0 0 512 512" xml:space="preserve" transform="rotate(180)">
  <g>
                              <g>
                                  <path d="M256,0C114.51,0,0,114.496,0,256c0,141.49,114.496,256,256,256c141.49,0,256-114.496,256-256C512,114.51,397.504,0,256,0z
                                      M256,478.39c-122.626,0-222.39-99.764-222.39-222.39S133.374,33.61,256,33.61S478.39,133.374,478.39,256
                                      S378.626,478.39,256,478.39z"/>
                              </g>
                          </g>
                          <g>
                              <g>
                                  <path d="M359.974,218.832l-86.716-86.72c-20.542-20.543-53.794-20.545-74.339,0c-20.544,20.543-20.545,53.794,0,74.339
                                      L248.468,256l-49.549,49.549c-20.543,20.542-20.545,53.794,0,74.339c20.54,20.542,53.795,20.546,74.337,0l86.717-86.717
                                      c9.929-9.927,15.396-23.128,15.396-37.169S369.903,228.76,359.974,218.832z M336.209,269.403l-86.718,86.718
                                      c-7.407,7.407-19.398,7.408-26.806,0c-7.408-7.409-7.408-19.397,0-26.807l61.432-61.432c6.563-6.563,6.563-17.203,0-23.766
                                      l-61.432-61.432c-7.408-7.409-7.408-19.397,0-26.807c7.408-7.408,19.398-7.408,26.805,0l86.717,86.717
                                      C343.599,249.987,343.599,262.013,336.209,269.403z"/>
                              </g>
                          </g>
    </svg>
          `
    },
        'arrow4': {
            next: `
        <svg class="bdt-arrow-icon" fill="${color}" height="28px" width="28px" version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" 
         viewBox="0 0 32 32" xml:space="preserve">
    <path d="M25.468,14.508l-20.967,-0.008c-0.828,-0 -1.501,0.672 -1.501,1.499c-0,0.828 0.672,1.501 1.499,1.501l21.125,0.009c-0.107,0.159 -0.234,0.306 -0.377,0.439c-3.787,3.502 -9.68,8.951 -9.68,8.951c-0.608,0.562 -0.645,1.511 -0.083,2.119c0.562,0.608 1.512,0.645 2.12,0.083c-0,0 5.892,-5.448 9.68,-8.95c1.112,-1.029 1.751,-2.47 1.766,-3.985c0.014,-1.515 -0.596,-2.968 -1.688,-4.018l-9.591,-9.221c-0.596,-0.574 -1.547,-0.556 -2.121,0.041c-0.573,0.597 -0.555,1.547 0.042,2.121l9.591,9.221c0.065,0.063 0.127,0.129 0.185,0.198Z"/><g id="Icon"/>
    </svg>
          `,
          prev: `
          <svg class="bdt-arrow-icon" fill="${color}" height="28px" width="28px" version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" 
           viewBox="0 0 32 32" xml:space="preserve" transform="rotate(180)">
      <path d="M25.468,14.508l-20.967,-0.008c-0.828,-0 -1.501,0.672 -1.501,1.499c-0,0.828 0.672,1.501 1.499,1.501l21.125,0.009c-0.107,0.159 -0.234,0.306 -0.377,0.439c-3.787,3.502 -9.68,8.951 -9.68,8.951c-0.608,0.562 -0.645,1.511 -0.083,2.119c0.562,0.608 1.512,0.645 2.12,0.083c-0,0 5.892,-5.448 9.68,-8.95c1.112,-1.029 1.751,-2.47 1.766,-3.985c0.014,-1.515 -0.596,-2.968 -1.688,-4.018l-9.591,-9.221c-0.596,-0.574 -1.547,-0.556 -2.121,0.041c-0.573,0.597 -0.555,1.547 0.042,2.121l9.591,9.221c0.065,0.063 0.127,0.129 0.185,0.198Z"/><g id="Icon"/>
      </svg>
            `,
        
        },

    };
	}

	function getIconsFor( color, type ) {
		var all = Icons( safeColor( color ) );
		return all[ type ] || all.arrow1;
	}

	function newDefaultSlides() {
		var data = [
			{
				title: 'Golden Summer',
				content: 'Bright blooms and warm light for a fresh look.',
			},
			{
				title: 'Mountain Escape',
				content: 'Clear air, still water, and wide open views.',
			},
			{
				title: 'Island Days',
				content: 'Sun, sand, and calm blue water.',
			},
			{
				title: 'City Lights',
				content: 'Warm evenings and a skyline full of stories.',
			},
		];
		return data.map( function ( item, index ) {
			return {
				title: item.title,
				content: item.content,
				buttonText: 'Learn More',
				buttonUrl: '#',
				showButton: true,
				rating: { size: 2 },
				showDateLink: false,
				imageUrl: defaultSlideImages[ index ] || placeholderImage,
				isOpen: true,
			};
		} );
	}

	function legacyDefaultSlides() {
		return [ 'Lorem Ipsum' ].map( function () {
			return {
				title: 'Lorem Ipsum',
				buttonText: 'Readmore',
				rating: { size: 2 },
				showDateLink: false,
				imageUrl: placeholderImage,
				isOpen: true,
				content: 'Lorem Ipsum is simply dummy text of the printing and typesetting industry.',
			};
		} );
	}

	function attributesObject() {
		return {
			slides: {
				type: 'array',
				default: newDefaultSlides(),
			},
			nextPrevarrow: {
				type: 'string',
				default: 'arrow1',
			},
			paginationtype: {
				type: 'string',
				default: 'bullets',
			},
			arrowsEnable: {
				type: 'boolean',
				default: true,
			},
			dotsEnable: {
				type: 'boolean',
				default: true,
			},
			autoplay: {
				type: 'boolean',
				default: false,
			},
			autoplayDelay: {
				type: 'number',
				default: 3000,
			},
			slidegap: {
				type: 'number',
				default: 10,
			},
			slidesPerView: {
				type: 'number',
				default: 1,
			},
			sliderSpeed: {
				type: 'number',
				default: 500,
			},
			currentblockId: {
				type: 'string',
				default: 'djnfd783n3-fdb37-dsf',
			},
			designTemplate: {
				type: 'string',
				default: 'clean',
			},
			color: {
				type: 'string',
				default: '#ffffff',
			},
			arrowColor: {
				type: 'string',
				default: '#ffffff',
			},
			fontSize: {
				type: 'string',
			},
			textAlign: {
				type: 'string',
				default: 'center',
			},
			verticalAlign: {
				type: 'string',
				default: 'center',
			},
			loop: {
				type: 'boolean',
				default: true,
			},
			pauseOnHover: {
				type: 'boolean',
				default: false,
			},
			centeredSlides: {
				type: 'boolean',
				default: false,
			},
			grabCursor: {
				type: 'boolean',
				default: false,
			},
			parallax: {
				type: 'boolean',
				default: false,
			},
			observer: {
				type: 'boolean',
				default: false,
			},
			effect: {
				type: 'string',
				default: 'slide',
			},
			sourceType: {
				type: 'string',
				default: 'manual',
			},
			sourcePostType: {
				type: 'string',
				default: 'post',
			},
			sourceCount: {
				type: 'number',
				default: 5,
			},
			sourcePostId: {
				type: 'number',
				default: 0,
			},
			sourceField: {
				type: 'string',
				default: '',
			},
		};
	}

	// Blocks saved before design templates used dark text and had no template.
	function oldAttributesObject() {
		var attributes = attributesObject();
		delete attributes.designTemplate;
		attributes.color = Object.assign( {}, attributes.color, { default: '#000' } );
		attributes.arrowColor = Object.assign( {}, attributes.arrowColor, { default: '#000' } );
		attributes.slides = Object.assign( {}, attributes.slides, { default: legacyDefaultSlides() } );
		return attributes;
	}

	// Legacy blocks used the old build path for the default placeholder image.
	function legacyAttributesObject() {
		var attributes = oldAttributesObject();
		attributes.slides = Object.assign( {}, attributes.slides, {
			default: attributes.slides.default.map( function ( slide ) {
				return Object.assign( {}, slide, { imageUrl: legacyPlaceholderImage } );
			} ),
		} );
		return attributes;
	}

	function migrateDesignTemplate( attributes ) {
		return Object.assign( {}, attributes, { designTemplate: '' } );
	}

	function migrateLegacyPlaceholder( attributes ) {
		var migrated = Object.assign( { designTemplate: '' }, attributes );
		if ( attributes.slides ) {
			migrated.slides = attributes.slides.map( function ( slide ) {
				if ( slide && typeof slide.imageUrl === 'string' && LEGACY_PLACEHOLDER_PATTERN.test( slide.imageUrl ) ) {
					return Object.assign( {}, slide, { imageUrl: placeholderImage } );
				}
				return slide;
			} );
		}
		return migrated;
	}

	var VERTICAL_ALIGN = [
		{ label: __( 'Top', TD ), value: 'flex-start' },
		{ label: __( 'Middle', TD ), value: 'center' },
		{ label: __( 'Bottom', TD ), value: 'flex-end' },
	];

	var TEXT_ALIGN = [
		{ label: __( 'Left', TD ), value: 'flex-start' },
		{ label: __( 'Right', TD ), value: 'flex-end' },
		{ label: __( 'Center', TD ), value: 'center' },
		{ label: __( 'Justify', TD ), value: 'stretch' },
	];

	function applyOptionalSettings( settings, attributes ) {
		if ( attributes.centeredSlides ) {
			settings.centeredSlides = true;
		}
		if ( attributes.grabCursor ) {
			settings.grabCursor = true;
		}
		if ( attributes.parallax ) {
			settings.parallax = true;
		}
		if ( attributes.observer ) {
			settings.observer = true;
			settings.observeParents = true;
		}
		if ( attributes.effect && attributes.effect !== 'slide' ) {
			settings.effect = attributes.effect;
		}
		return settings;
	}

	function buildBreakpoints( attributes ) {
		return {
			300: {
				slidesPerView: 1,
				spaceBetween: 10,
			},
			768: {
				slidesPerView: attributes.slidesPerView,
				spaceBetween: attributes.slidegap,
			},
			1024: {
				slidesPerView: attributes.slidesPerView,
				spaceBetween: attributes.slidegap,
			},
		};
	}

	function buildSaveSettings( attributes, includeBreakpoints ) {
		var swiperSettings = applyOptionalSettings( {
			loop: !! attributes.loop,
			spaceBetween: attributes.slidegap,
			autoplay: attributes.autoplay ? {
				delay: attributes.autoplayDelay || 2500,
				disableOnInteraction: false,
			} : false,
			slidesPerView: attributes.slidesPerView,
			speed: attributes.sliderSpeed,
			pauseOnHover: !! attributes.pauseOnHover,
			pagination: {
				type: attributes.paginationtype,
				clickable: true,
				el: '#swiper-id' + attributes.currentblockId + ' .aios-pagination',
			},
			navigation: {
				nextEl: '#swiper-id' + attributes.currentblockId + ' .aios-button-next',
				prevEl: '#swiper-id' + attributes.currentblockId + ' .aios-button-prev',
			},
		}, attributes );

		if ( includeBreakpoints !== false ) {
			swiperSettings.breakpoints = buildBreakpoints( attributes );
		}

		return swiperSettings;
	}

	function renderSlideInner( attributes, slide ) {
		var color = attributes.color;
		var fontSize = attributes.fontSize;
		var titleStyle = { color: color, fontSize: fontSize };
		var titleUrl = safeUrl( slide.titleUrl );

		var titleEl = titleUrl
			? el(
				'a',
				{ href: titleUrl, target: '_blank' },
				' ',
				el( 'h3', { className: 'aios-title', style: titleStyle }, slide.title )
			)
			: el( 'h3', { className: 'aios-title', style: titleStyle }, slide.title );

		var buttonEl = null;
		if ( slide.showButton && slide.buttonText && slide.buttonText.length > 0 ) {
			buttonEl = el(
				'a',
				{
					href: safeUrl( slide.buttonUrl ) || '#',
					className: 'aios-slider-button',
					target: slide.openNewTab ? '_blank' : '_self',
					rel: 'noopener',
					style: { color: color, fontSize: fontSize },
				},
				slide.buttonText
			);
		}

		return [
			titleEl,
			slide.datetime ? el(
				'div',
				{ className: 'aios-date-time', style: { color: color, fontSize: fontSize } },
				slide.datetime
			) : null,
			slide.content ? el(
				'div',
				{ className: 'slide-content', style: { color: color, fontSize: fontSize } },
				slide.content
			) : null,
			buttonEl,
		];
	}

	function renderSlide( attributes, slide, key ) {
		return el(
			'div',
			{ className: 'swiper-slide', key: key },
			slide.imageUrl ? el(
				'div',
				{ className: 'slider-image' },
				el( 'img', { src: slide.imageUrl, alt: slide.title } )
			) : null,
			el(
				'div',
				{
					className: 'slider-content',
					style: {
						justifyContent: attributes.verticalAlign,
						alignItems: attributes.textAlign,
					},
				},
				renderSlideInner( attributes, slide )
			)
		);
	}

	function renderNavigation( attributes, refs ) {
		if ( ! attributes.arrowsEnable && ! attributes.dotsEnable ) {
			return null;
		}
		var icons = getIconsFor( attributes.arrowColor, attributes.nextPrevarrow );
		refs = refs || {};
		return el(
			'div',
			{ className: 'aios-navigation-pagi-wrap' },
			attributes.arrowsEnable ? el(
				'div',
				{ className: 'aios-navigation-wrap' },
				el(
					'div',
					{
						className: 'aios-button-next aios-navigation-btn',
						ref: refs.next,
						tabIndex: '0',
						role: 'button',
						'aria-label': 'Next slide',
						'aria-controls': 'swiper-wrapper-d642b4d7931f46a0',
					},
					el( 'div', {
						className: 'aios-link aios-link--arrowed',
						dangerouslySetInnerHTML: { __html: icons.next },
					} )
				),
				el(
					'div',
					{
						className: 'aios-button-prev aios-navigation-btn',
						ref: refs.prev,
						tabIndex: '0',
						role: 'button',
						'aria-label': 'Previous slide',
						'aria-controls': 'swiper-wrapper-d642b4d7931f46a0',
					},
					el( 'div', {
						className: 'aios-link aios-link--arrowed',
						dangerouslySetInnerHTML: { __html: icons.prev },
					} )
				)
			) : null,
			attributes.dotsEnable ? el( 'div', { className: 'aios-pagination', ref: refs.pagi } ) : null
		);
	}

	function renderDynamicShell( attributes, blockProps, swiperSettings ) {
		return el(
			'div',
			blockProps,
			el(
				'div',
				{
					className: 'swiper-container-wraper',
					id: 'swiper-id' + attributes.currentblockId,
				},
				el(
					'div',
					{
						className: 'swiper-container',
						'data-settings': JSON.stringify( swiperSettings ),
					},
					el( 'div', { className: 'swiper-wrapper' } )
				),
				renderNavigation( attributes )
			)
		);
	}

	function renderSaveMarkup( attributes, blockProps, swiperSettings ) {
		return el(
			'div',
			blockProps,
			attributes.slides.length > 0
				? el(
					'div',
					{
						className: 'swiper-container-wraper',
						id: 'swiper-id' + attributes.currentblockId,
					},
					el(
						'div',
						{
							className: 'swiper-container',
							'data-settings': JSON.stringify( swiperSettings ),
						},
						el(
							'div',
							{ className: 'swiper-wrapper' },
							attributes.slides.map( function ( slide, index ) {
								return renderSlide( attributes, slide, index );
							} )
						)
					),
					renderNavigation( attributes )
				)
				: el( 'p', null, 'No slides added yet.' )
		);
	}

	function Save( props ) {
		var attributes = props.attributes;
		// Dynamic sources are rendered by PHP on every page load, so they save no HTML.
		if ( attributes.sourceType && attributes.sourceType !== 'manual' ) {
			return null;
		}

		var templateClass = getDesignTemplateClass( attributes );
		var blockProps = useBlockProps.save( templateClass ? { className: templateClass } : {} );
		var swiperSettings = buildSaveSettings( attributes, true );

		return renderSaveMarkup( attributes, blockProps, swiperSettings );
	}

	// Older dynamic blocks saved an empty slider shell in the post body.
	function LegacyDynamicSave( props ) {
		var attributes = props.attributes;
		var templateClass = getDesignTemplateClass( attributes );
		var blockProps = useBlockProps.save( templateClass ? { className: templateClass } : {} );
		return renderDynamicShell( attributes, blockProps, buildSaveSettings( attributes, true ) );
	}

	// Version saved before design templates existed.
	function LegacySaveV4( props ) {
		var attributes = props.attributes;
		if ( attributes.sourceType && attributes.sourceType !== 'manual' ) {
			return null;
		}
		var blockProps = useBlockProps.save();
		var swiperSettings = buildSaveSettings( attributes, true );
		return renderSaveMarkup( attributes, blockProps, swiperSettings );
	}

	// Deprecated wrapper markup. Old blocks used the build folder for the default placeholder image.
	function renderLegacySave( props, includeBreakpoints ) {
		var attributes = Object.assign( {}, props.attributes );
		attributes.slides = ( props.attributes.slides || [] ).map( function ( slide ) {
			if ( slide && slide.imageUrl === placeholderImage && legacyPlaceholderImage ) {
				return Object.assign( {}, slide, { imageUrl: legacyPlaceholderImage } );
			}
			return slide;
		} );
		var blockProps = useBlockProps.save();
		return renderSaveMarkup( attributes, blockProps, buildSaveSettings( attributes, includeBreakpoints ) );
	}

	function LegacySaveV3( props ) {
		return renderLegacySave( props, true );
	}

	function LegacySaveV2( props ) {
		return renderLegacySave( props, false );
	}

	function EditableSlide( props ) {
		var attributes = props.attributes;
		var slide = props.slide;
		var index = props.index;
		var clientId = props.clientId;
		var setAttributes = props.setAttributes;

		function updateSlide( patch ) {
			var updatedSlides = attributes.slides.map( function ( item, i ) {
				if ( i !== index ) {
					return item;
				}
				return Object.assign( {}, item, patch );
			} );
			setAttributes( { slides: updatedSlides } );
		}

		function updateSlideWithValue( key, value ) {
			var patch = {};
			patch[ key ] = value;
			updateSlide( patch );
		}

		function removeSlide() {
			var updatedSlides = attributes.slides.filter( function ( _, i ) {
				return i !== index;
			} );
			setAttributes( { slides: updatedSlides } );
		}

		function duplicateSlide() {
			var slideToDuplicate = attributes.slides[ index ];
			var slideCopy = JSON.parse( JSON.stringify( slideToDuplicate ) );
			var updatedSlides = attributes.slides.slice();
			updatedSlides.splice( index + 1, 0, slideCopy );
			setAttributes( { slides: updatedSlides } );
		}

		var dateId = 'slideDate-' + clientId + '-' + index;

		return el(
			PanelBody,
			{
				className: 'slides-list-body',
				title: __( 'Slide', TD ) + ' #' + ( index + 1 ),
				initialOpen: false,
				icon: svgIcon(
					'0 0 448 512',
					'<path d="M208 0H332.1c12.7 0 24.9 5.1 33.9 14.1l67.9 67.9c9 9 14.1 21.2 14.1 33.9V336c0 26.5-21.5 48-48 48H208c-26.5 0-48-21.5-48-48V48c0-26.5 21.5-48 48-48zM48 128h80v64H64V448H256V416h64v48c0 26.5-21.5 48-48 48H48c-26.5 0-48-21.5-48-48V176c0-26.5 21.5-48 48-48z" transform="scale(0.8)"></path>'
				),
				variant: 'secondary',
			},
			el(
				'div',
				{ className: 'slide-settings' },
				el( TextControl, {
					label: __( 'Title', TD ),
					value: slide.title,
					onChange: function ( value ) {
						updateSlideWithValue( 'title', value );
					},
				} ),
				el( TextareaControl, {
					label: __( 'Content', TD ),
					value: slide.content,
					rows: 2,
					onChange: function ( value ) {
						updateSlideWithValue( 'content', value );
					},
					placeholder: __( 'Enter slide content here...', TD ),
				} ),
				el( ToggleControl, {
					label: __( 'Show Date/Title link Field', TD ),
					checked: !! slide.showDateLink,
					onChange: function ( value ) {
						updateSlideWithValue( 'showDateLink', value );
					},
				} ),
				slide.showDateLink ? el(
					Fragment,
					null,
					el( 'label', { htmlFor: dateId }, 'Date' ),
					el( 'input', {
						value: slide.datetime || '',
						onChange: function ( event ) {
							updateSlideWithValue( 'datetime', event.target.value );
						},
						type: 'datetime-local',
						id: dateId,
						name: 'slideDate',
					} ),
					el( TextControl, {
						label: __( 'Title link URl', TD ),
						value: slide.titleUrl || '',
						onChange: function ( value ) {
							updateSlideWithValue( 'titleUrl', value );
						},
						placeholder: __( 'https://www.google.co.in/', TD ),
					} )
				) : null,
				el( ToggleControl, {
					label: __( 'Show Button', TD ),
					checked: !! slide.showButton,
					onChange: function ( value ) {
						updateSlideWithValue( 'showButton', value );
					},
				} ),
				slide.showButton ? el(
					Fragment,
					null,
					el( TextControl, {
						label: __( 'Button Text', TD ),
						value: slide.buttonText || '',
						onChange: function ( value ) {
							updateSlideWithValue( 'buttonText', value );
						},
					} ),
					el( TextControl, {
						label: __( 'Button URL', TD ),
						value: slide.buttonUrl || '',
						onChange: function ( value ) {
							updateSlideWithValue( 'buttonUrl', value );
						},
					} ),
					el( ToggleControl, {
						label: __( 'Open in New Tab', TD ),
						checked: !! slide.openNewTab,
						onChange: function ( value ) {
							updateSlideWithValue( 'openNewTab', value );
						},
					} )
				) : null,
				el(
					'div',
					{ className: 'media-upload-wrap' },
					slide.imageUrl ? el( 'img', { src: slide.imageUrl, alt: slide.title, width: 100 } ) : el( 'span', null, __( 'No Image', TD ) ),
					el( MediaUpload, {
						onSelect: function ( image ) {
							updateSlideWithValue( 'imageUrl', image && image.url ? image.url : '' );
						},
						allowedTypes: [ 'image' ],
						value: slide.imageUrl,
						render: function ( obj ) {
							return el(
								Button,
								{
									size: 'small',
									iconSize: 15,
									icon: svgIcon(
										'0 0 512 512',
										'<path d="M288 109.3V352c0 17.7-14.3 32-32 32s-32-14.3-32-32V109.3l-73.4 73.4c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3l128-128c12.5-12.5 32.8-12.5 45.3 0l128 128c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L288 109.3zM64 352H192c0 35.3 28.7 64 64 64s64-28.7 64-64H448c35.3 0 64 28.7 64 64v32c0 35.3-28.7 64-64 64H64c-35.3 0-64-28.7-64-64V416c0-35.3 28.7-64 64-64zM432 456a24 24 0 1 0 0-48 24 24 0 1 0 0 48z"></path>'
									),
									onClick: obj.open,
									variant: 'secondary',
								},
								__( 'Upload Image', TD )
							);
						},
					} )
				),
				el(
					'div',
					{ className: 'components-button-group dup-delete-media' },
					el(
						Button,
						{
							size: 'small',
							iconSize: 15,
							icon: svgIcon(
								'0 0 448 512',
								'<path d="M135.2 17.7L128 32H32C14.3 32 0 46.3 0 64S14.3 96 32 96H416c17.7 0 32-14.3 32-32s-14.3-32-32-32H320l-7.2-14.3C307.4 6.8 296.3 0 284.2 0H163.8c-12.1 0-23.2 6.8-28.6 17.7zM416 128H32L53.2 467c1.6 25.3 22.6 45 47.9 45H346.9c25.3 0 46.3-19.7 47.9-45L416 128z"></path>'
							),
							variant: 'secondary',
							onClick: removeSlide,
							className: 'remove-slide-button',
						},
						__( 'Remove', TD )
					),
					el(
						Button,
						{
							size: 'small',
							iconSize: 15,
							variant: 'secondary',
							icon: svgIcon(
								'0 0 448 512',
								'<path d="M208 0H332.1c12.7 0 24.9 5.1 33.9 14.1l67.9 67.9c9 9 14.1 21.2 14.1 33.9V336c0 26.5-21.5 48-48 48H208c-26.5 0-48-21.5-48-48V48c0-26.5 21.5-48 48-48zM48 128h80v64H64V448H256V416h64v48c0 26.5-21.5 48-48 48H48c-26.5 0-48-21.5-48-48V176c0-26.5 21.5-48 48-48z"></path>'
							),
							onClick: duplicateSlide,
							className: 'duplicate-slide-button',
						},
						__( 'Duplicate', TD )
					)
				)
			)
		);
	}

	function Edit( props ) {
		var attributes = props.attributes;
		var setAttributes = props.setAttributes;
		var clientId = props.clientId;
		var blockProps = useBlockProps();

		var sliderRef = useRef( null );
		var swiperRef = useRef( null );
		var nextRef = useRef( null );
		var prevRef = useRef( null );
		var pagiRef = useRef( null );

		var dynamicSlidesState = useState( [] );
		var dynamicSlides = dynamicSlidesState[ 0 ];
		var setDynamicSlides = dynamicSlidesState[ 1 ];
		var dynamicLoadedState = useState( false );
		var dynamicLoaded = dynamicLoadedState[ 0 ];
		var setDynamicLoaded = dynamicLoadedState[ 1 ];
		var slides = attributes.sourceType === 'manual' ? attributes.slides : dynamicSlides;

		useEffect( function () {
			if ( attributes.currentblockId !== clientId ) {
				setAttributes( { currentblockId: clientId } );
			}
		}, [] );

		// Load dynamic slides for the preview. These are not stored in the saved content.
		useEffect( function () {
			if ( attributes.sourceType === 'manual' ) {
				setDynamicLoaded( true );
				return;
			}
			if ( ! wp.apiFetch ) {
				setDynamicSlides( [] );
				setDynamicLoaded( true );
				return;
			}

			var active = true;
			setDynamicLoaded( false );
			var currentPostId = 0;
			try {
				var editor = wp.data && wp.data.select( 'core/editor' );
				if ( editor && editor.getCurrentPostId ) {
					currentPostId = editor.getCurrentPostId() || 0;
				}
			} catch ( e ) {
				currentPostId = 0;
			}

			var params = {
				source_type: attributes.sourceType,
				post_type: attributes.sourcePostType,
				count: attributes.sourceCount,
				post_id: attributes.sourcePostId,
				field: attributes.sourceField,
				context_post_id: currentPostId,
			};
			var query = Object.keys( params ).filter( function ( key ) {
				return params[ key ] !== '' && params[ key ] !== null && typeof params[ key ] !== 'undefined';
			} ).map( function ( key ) {
				return encodeURIComponent( key ) + '=' + encodeURIComponent( params[ key ] );
			} ).join( '&' );

			wp.apiFetch( {
				path: '/mbs/v1/slides?' + query,
				headers: sliderData.restNonce ? { 'X-WP-Nonce': sliderData.restNonce } : {},
			} ).then( function ( response ) {
				if ( active ) {
					setDynamicSlides( response && response.slides ? response.slides : [] );
					setDynamicLoaded( true );
				}
			} ).catch( function () {
				if ( active ) {
					setDynamicSlides( [] );
					setDynamicLoaded( true );
				}
			} );

			return function () {
				active = false;
			};
		}, [
			attributes.sourceType,
			attributes.sourcePostType,
			attributes.sourceCount,
			attributes.sourcePostId,
			attributes.sourceField,
		] );

		// Rebuild the preview instance when layout/slider options change.
		useEffect( function () {
			if ( swiperRef.current && ! swiperRef.current.destroyed ) {
				swiperRef.current.destroy( true, true );
				swiperRef.current = null;
			}
			if ( ! sliderRef.current || typeof window.Swiper !== 'function' || ! slides.length ) {
				return;
			}

			var slideCount = slides.length;
			var maxSpv = Math.max(
				parseInt( attributes.slidesPerView, 10 ) || 1,
				1
			);
			var settings = applyOptionalSettings( {
				loop: !! attributes.loop && slideCount > maxSpv,
				spaceBetween: attributes.slidegap,
				slidesPerView: attributes.slidesPerView,
				autoplay: attributes.autoplay ? {
					delay: attributes.autoplayDelay || 2500,
					disableOnInteraction: false,
					pauseOnMouseEnter: !! attributes.pauseOnHover,
				} : false,
				speed: attributes.sliderSpeed,
				keyboard: { enabled: true, onlyInViewport: true },
				pagination: {
					el: pagiRef.current || undefined,
					clickable: true,
					type: attributes.paginationtype,
				},
				navigation: {
					nextEl: nextRef.current || undefined,
					prevEl: prevRef.current || undefined,
				},
				breakpoints: buildBreakpoints( attributes ),
			}, attributes );

			var instance = new window.Swiper( sliderRef.current, settings );
			swiperRef.current = instance;

			return function () {
				if ( swiperRef.current && ! swiperRef.current.destroyed ) {
					swiperRef.current.destroy( true, true );
					swiperRef.current = null;
				}
			};
		}, [
			slides.length,
			dynamicSlides,
			attributes.sourceType,
			attributes.sourcePostType,
			attributes.sourceCount,
			attributes.sourcePostId,
			attributes.sourceField,
			attributes.slidesPerView,
			attributes.slidegap,
			attributes.autoplay,
			attributes.autoplayDelay,
			attributes.sliderSpeed,
			attributes.arrowsEnable,
			attributes.dotsEnable,
			attributes.paginationtype,
			attributes.loop,
			attributes.pauseOnHover,
			attributes.centeredSlides,
			attributes.grabCursor,
			attributes.parallax,
			attributes.observer,
			attributes.effect,
		] );

		// Update Swiper after slide content changes.
		useEffect( function () {
			if ( swiperRef.current && ! swiperRef.current.destroyed ) {
				swiperRef.current.update();
			}
		}, [ slides ] );

		function addSlide() {
			var newSlide = {
				title: 'Lorem Ipsum',
				rating: { size: 5 },
				buttonText: 'Readmore',
				imageUrl: defaultSlideImages.length ? defaultSlideImages[ attributes.slides.length % defaultSlideImages.length ] : placeholderImage,
				content: 'Lorem Ipsum is simply dummy text of the printing',
				showDateLink: false,
			};
			setAttributes( { slides: attributes.slides.concat( [ newSlide ] ) } );
		}

		var inspector = el(
			InspectorControls,
			null,
			el(
				TabPanel,
				{
					className: 'parent-tab-panel',
					activeClass: 'active-tab',
					tabs: [
						{ name: 'SlidesList', title: __( 'Slides List', TD ), className: 'SlidesList' },
						{ name: 'SliderSettings', title: __( 'Settings', TD ), className: 'SliderSettings' },
						{ name: 'SliderStyle', title: __( 'Style', TD ), className: 'SliderStyle' },
					],
				},
				function ( tab ) {
					if ( tab.name === 'SlidesList' ) {
						var sourcePanel = el(
							PanelBody,
							{ title: __( 'Slide Source', TD ), initialOpen: true },
							el( SelectControl, {
								label: __( 'Source', TD ),
								value: attributes.sourceType,
								options: [
									{ label: __( 'Manual Slides', TD ), value: 'manual' },
									{ label: __( 'Latest Posts', TD ), value: 'posts' },
									{ label: __( 'WooCommerce Products', TD ), value: 'products' },
									{ label: __( 'Custom Fields', TD ), value: 'custom_fields' },
								],
								onChange: function ( value ) {
									setAttributes( { sourceType: value } );
								},
							} ),
							attributes.sourceType === 'posts' ? el(
								Fragment,
								null,
								el( SelectControl, {
									label: __( 'Post Type', TD ),
									value: attributes.sourcePostType,
									options: postTypes,
									onChange: function ( value ) {
										setAttributes( { sourcePostType: value } );
									},
								} ),
								el( RangeControl, {
									label: __( 'Number of Slides', TD ),
									value: attributes.sourceCount,
									min: 1,
									max: 20,
									onChange: function ( value ) {
										setAttributes( { sourceCount: value } );
									},
								} )
							) : null,
							attributes.sourceType === 'products' ? el(
								Fragment,
								null,
								! sliderData.woocommerceActive ? el( 'p', { className: 'mbs-source-warning' }, __( 'WooCommerce is not active. The slider will show no slides.', TD ) ) : null,
								el( RangeControl, {
									label: __( 'Number of Products', TD ),
									value: attributes.sourceCount,
									min: 1,
									max: 20,
									onChange: function ( value ) {
										setAttributes( { sourceCount: value } );
									},
								} )
							) : null,
							attributes.sourceType === 'custom_fields' ? el(
								Fragment,
								null,
								el( TextControl, {
									label: __( 'Field Name', TD ),
									value: attributes.sourceField,
									placeholder: 'slides',
									onChange: function ( value ) {
										setAttributes( { sourceField: value } );
									},
								} ),
								el( TextControl, {
									label: __( 'Post ID', TD ),
									type: 'number',
									value: attributes.sourcePostId,
									help: __( 'Use 0 for the current page.', TD ),
									onChange: function ( value ) {
										setAttributes( { sourcePostId: parseInt( value, 10 ) || 0 } );
									},
								} ),
								el( 'p', { className: 'mbs-source-help' }, __( 'The field must hold a list of slides. Each row can have title, content, image, link, buttonText and buttonUrl.', TD ) )
							) : null,
							attributes.sourceType !== 'manual' ? el( 'p', { className: 'mbs-source-note' }, __( 'Slides update automatically from this source.', TD ) ) : null
						);

						if ( attributes.sourceType !== 'manual' ) {
							return el(
								Fragment,
								null,
								sourcePanel,
								! dynamicLoaded ? el( 'p', null, __( 'Loading slides…', TD ) ) : null
							);
						}

						return el(
							Fragment,
							null,
							sourcePanel,
							el(
								PanelBody,
								{ title: __( 'Slides', TD ), initialOpen: true },
								attributes.slides.length > 0 ? attributes.slides.map( function ( slide, index ) {
									return el( EditableSlide, {
										key: index,
										slide: slide,
										index: index,
										attributes: attributes,
										setAttributes: setAttributes,
										clientId: clientId,
									} );
								} ) : null,
								el(
									'div',
									{ className: 'add_newslide' },
									el(
										Button,
										{
											onClick: addSlide,
											size: 'compact',
											iconSize: 15,
											variant: 'primary',
											icon: svgIcon(
												'0 0 24 24',
												'<path d="M12 2C11.448 2 11 2.448 11 3V11H3C2.448 11 2 11.448 2 12C2 12.552 2.448 13 3 13H11V21C11 21.552 11.448 22 12 22C12.552 22 13 21.552 13 21V13H21C21.552 13 22 12.552 22 12C22 11.448 21.552 11 21 11H13V3C13 2.448 12.552 2 12 2Z" />'
											),
										},
										__( 'Add New Slide', TD )
									)
								)
							)
						);
					}

					if ( tab.name === 'SliderSettings' ) {
						return el(
							PanelBody,
							{ title: __( 'Settings', TD ), initialOpen: true },
							el( ToggleControl, {
								label: __( 'Show Arrows', TD ),
								checked: !! attributes.arrowsEnable,
								onChange: function ( value ) {
									setAttributes( { arrowsEnable: value } );
								},
							} ),
							el( ToggleControl, {
								label: __( 'Show dots', TD ),
								checked: !! attributes.dotsEnable,
								onChange: function ( value ) {
									setAttributes( { dotsEnable: value } );
								},
							} ),
							el( ToggleControl, {
								label: __( 'Autoplay', TD ),
								checked: !! attributes.autoplay,
								onChange: function ( value ) {
									setAttributes( { autoplay: value } );
								},
							} ),
							attributes.autoplay ? el( RangeControl, {
								label: __( 'Autoplay Delay (ms)', TD ),
								value: attributes.autoplayDelay,
								onChange: function ( value ) {
									setAttributes( { autoplayDelay: value } );
								},
								min: 100,
								max: 10000,
								step: 100,
							} ) : null,
							el( ToggleControl, {
								label: __( 'Loop', TD ),
								checked: !! attributes.loop,
								onChange: function ( value ) {
									setAttributes( { loop: value } );
								},
							} ),
							el( ToggleControl, {
								label: __( 'Pause on Hover', TD ),
								checked: !! attributes.pauseOnHover,
								onChange: function ( value ) {
									setAttributes( { pauseOnHover: value } );
								},
							} ),
							el( ToggleControl, {
								label: __( 'Centered Slides', TD ),
								checked: !! attributes.centeredSlides,
								onChange: function ( value ) {
									setAttributes( { centeredSlides: value } );
								},
							} ),
							el( ToggleControl, {
								label: __( 'Grab Cursor', TD ),
								checked: !! attributes.grabCursor,
								onChange: function ( value ) {
									setAttributes( { grabCursor: value } );
								},
							} ),
							el( ToggleControl, {
								label: __( 'Parallax', TD ),
								checked: !! attributes.parallax,
								onChange: function ( value ) {
									setAttributes( { parallax: value } );
								},
							} ),
							el( ToggleControl, {
								label: __( 'Observer', TD ),
								checked: !! attributes.observer,
								onChange: function ( value ) {
									setAttributes( { observer: value } );
								},
							} ),
							el( SelectControl, {
								label: __( 'Effect', TD ),
								value: attributes.effect,
								options: [
									{ label: __( 'Slide', TD ), value: 'slide' },
									{ label: __( 'Fade', TD ), value: 'fade' },
									{ label: __( 'Coverflow', TD ), value: 'coverflow' },
								],
								onChange: function ( value ) {
									setAttributes( { effect: value } );
								},
							} ),
							el( RangeControl, {
								label: __( 'Slides Per View', TD ),
								value: attributes.slidesPerView,
								onChange: function ( value ) {
									setAttributes( { slidesPerView: value } );
								},
								min: 1,
								max: 5,
							} ),
							el( RangeControl, {
								label: __( 'Slides Gap', TD ),
								value: attributes.slidegap,
								onChange: function ( value ) {
									setAttributes( { slidegap: value } );
								},
								min: 1,
								max: 30,
							} ),
							el( RangeControl, {
								label: __( 'Slider Speed (ms)', TD ),
								value: attributes.sliderSpeed,
								onChange: function ( value ) {
									setAttributes( { sliderSpeed: value } );
								},
								min: 200,
								max: 2000,
								step: 100,
							} ),
							( attributes.arrowsEnable && ToggleGroupControl && ToggleGroupControlOptionIcon ) ? el(
								ToggleGroupControl,
								{
									__next40pxDefaultSize: true,
									__nextHasNoMarginBottom: true,
									isBlock: true,
									label: 'Next/Prev Arrow',
									value: attributes.nextPrevarrow,
									onChange: function ( value ) {
										setAttributes( { nextPrevarrow: value } );
									},
								},
								el( ToggleGroupControlOptionIcon, {
									label: 'arrow',
									icon: svgIcon(
										'0 0 32 32',
										'<g fill="none" stroke="#000" stroke-width="1.5" stroke-linejoin="round" stroke-miterlimit="10"><circle cx="16" cy="16" r="15.12"></circle><path d="M16.14 9.93L22.21 16l-6.07 6.07M8.23 16h13.98" /></g>'
									),
									value: 'arrow1',
								} ),
								el( ToggleGroupControlOptionIcon, {
									label: 'arrow',
									icon: svgIcon(
										'0 0 512 512',
										'<g><g><path d="M441.773,240.915L207.106,6.248C203.106,2.248,197.679,0,192.021,0H85.355C66.349,0,56.831,22.979,70.27,36.418 L289.852,256L70.27,475.582C56.831,489.021,66.349,512,85.355,512h106.667c5.658,0,11.084-2.248,15.085-6.248l234.667-234.667 C450.104,262.754,450.104,249.246,441.773,240.915z M183.185,469.333h-46.327l198.248-198.248c8.331-8.331,8.331-21.839,0-30.17 L136.858,42.667h46.327L396.518,256L183.185,469.333z"/></g></g>'
									),
									value: 'arrow2',
								} ),
								el( ToggleGroupControlOptionIcon, {
									label: 'arrow',
									value: 'arrow3',
									icon: svgIcon(
										'0 0 512 512',
										'<g><g><path d="M256,0C114.51,0,0,114.496,0,256c0,141.49,114.496,256,256,256c141.49,0,256-114.496,256-256C512,114.51,397.504,0,256,0z M256,478.39c-122.626,0-222.39-99.764-222.39-222.39S133.374,33.61,256,33.61S478.39,133.374,478.39,256 S378.626,478.39,256,478.39z"/></g></g><g><g><path d="M359.974,218.832l-86.716-86.72c-20.542-20.543-53.794-20.545-74.339,0c-20.544,20.543-20.545,53.794,0,74.339 L248.468,256l-49.549,49.549c-20.543,20.542-20.545,53.794,0,74.339c20.54,20.542,53.795,20.546,74.337,0l86.717-86.717 c9.929-9.927,15.396-23.128,15.396-37.169S369.903,228.76,359.974,218.832z M336.209,269.403l-86.718,86.718 c-7.407,7.407-19.398,7.408-26.806,0c-7.408-7.409-7.408-19.397,0-26.807l61.432-61.432c6.563-6.563,6.563-17.203,0-23.766 l-61.432-61.432c-7.408-7.409-7.408-19.397,0-26.807c7.408-7.408,19.398-7.408,26.805,0l86.717,86.717 C343.599,249.987,343.599,262.013,336.209,269.403z"/></g></g>'
									),
								} ),
								el( ToggleGroupControlOptionIcon, {
									label: 'arrow',
									value: 'arrow4',
									icon: svgIcon(
										'0 0 32 32',
										'<path d="M25.468,14.508l-20.967,-0.008c-0.828,-0 -1.501,0.672 -1.501,1.499c-0,0.828 0.672,1.501 1.499,1.501l21.125,0.009c-0.107,0.159 -0.234,0.306 -0.377,0.439c-3.787,3.502 -9.68,8.951 -9.68,8.951c-0.608,0.562 -0.645,1.511 -0.083,2.119c0.562,0.608 1.512,0.645 2.12,0.083c-0,0 5.892,-5.448 9.68,-8.95c1.112,-1.029 1.751,-2.47 1.766,-3.985c0.014,-1.515 -0.596,-2.968 -1.688,-4.018l-9.591,-9.221c-0.596,-0.574 -1.547,-0.556 -2.121,0.041c-0.573,0.597 -0.555,1.547 0.042,2.121l9.591,9.221c0.065,0.063 0.127,0.129 0.185,0.198Z" /><g id="Icon" />'
									),
								} )
							) : null,
							( attributes.dotsEnable && ToggleGroupControl && ToggleGroupControlOptionIcon ) ? el(
								ToggleGroupControl,
								{
									__next40pxDefaultSize: true,
									__nextHasNoMarginBottom: true,
									isBlock: true,
									label: 'Pagination Type',
									value: attributes.paginationtype,
									onChange: function ( value ) {
										setAttributes( { paginationtype: value } );
									},
								},
								el( ToggleGroupControlOptionIcon, {
									label: 'Bullets',
									icon: svgIcon(
										'0 0 36 12',
										'<circle cx="6" cy="6" r="3" fill="currentColor" /><circle cx="18" cy="6" r="3" fill="currentColor" /><circle cx="30" cy="6" r="3" fill="currentColor" />'
									),
									value: 'bullets',
								} ),
								el( ToggleGroupControlOptionIcon, {
									label: 'Fraction',
									icon: svgIcon(
										'0 0 50 20',
										'<text x="0" y="15" font-family="Arial" font-size="14" fill="currentColor">1</text><text x="18" y="15" font-family="Arial" font-size="20" fill="currentColor">/</text><text x="30" y="15" font-family="Arial" font-size="20" fill="currentColor">2</text>'
									),
									value: 'fraction',
								} )
							) : null
						);
					}

					if ( tab.name === 'SliderStyle' ) {
						var presetKeys = Object.keys( designPresets );
						var selectedPreset = designPresets[ attributes.designTemplate ];
						var templatePanel = presetKeys.length ? el(
							PanelBody,
							{ title: __( 'Design Template', TD ), initialOpen: true },
							el( 'p', { className: 'mbs-template-help' }, __( 'Pick a template. You can change any style setting below after you pick it.', TD ) ),
							el(
								'div',
								{ className: 'mbs-template-list' },
								presetKeys.map( function ( key ) {
									var preset = designPresets[ key ] || {};
									return el(
										Button,
										{
											key: key,
											variant: attributes.designTemplate === key ? 'primary' : 'secondary',
											'aria-pressed': attributes.designTemplate === key,
											onClick: function () {
												setAttributes( Object.assign( {}, preset.attributes || {}, { designTemplate: key } ) );
											},
										},
										preset.label || key
									);
								} )
							),
							selectedPreset ? el( 'p', { className: 'mbs-template-description' }, selectedPreset.description || '' ) : null
						) : null;
						return el(
							Fragment,
							null,
							templatePanel,
							el(
								PanelBody,
								{ title: __( 'Font color', TD ), initialOpen: true },
								el( ColorPaletteControl, {
									value: attributes.color,
									onChange: function ( value ) {
										setAttributes( { color: value } );
									},
								} )
							),
							el(
								PanelBody,
								{ title: __( 'Arrow color', TD ), initialOpen: false },
								el( ColorPaletteControl, {
									value: attributes.arrowColor,
									onChange: function ( value ) {
										setAttributes( { arrowColor: value } );
									},
								} )
							),
							el(
								PanelBody,
								{ title: __( 'Content Alignment', TD ), initialOpen: false },
								el( PanelRow, null, 'Text Align' ),
								el(
									ButtonGroup,
									null,
									TEXT_ALIGN.map( function ( item, index ) {
										return el(
											Button,
											{
												key: index,
												variant: attributes.textAlign === item.value ? 'primary' : 'secondary',
												'aria-pressed': attributes.textAlign === item.value,
												onClick: function () {
													setAttributes( { textAlign: item.value } );
												},
											},
											item.label
										);
									} )
								),
								el( PanelRow, null, 'Vertical Align' ),
								el(
									ButtonGroup,
									null,
									VERTICAL_ALIGN.map( function ( item, index ) {
										return el(
											Button,
											{
												key: index,
												variant: attributes.verticalAlign === item.value ? 'primary' : 'secondary',
												'aria-pressed': attributes.verticalAlign === item.value,
												onClick: function () {
													setAttributes( { verticalAlign: item.value } );
												},
											},
											item.label
										);
									} )
								)
							),
							el(
								PanelBody,
								{ title: __( 'Font Size', TD ), initialOpen: false },
								el( FontSizePicker, {
									label: 'Font Size',
									fontSizes: [
										{ name: __( 'Small', TD ), slug: 'small', size: 12 },
										{ name: __( 'Big', TD ), slug: 'big', size: 26 },
									],
									value: attributes.fontSize,
									fallbackFontSize: 12,
									onChange: function ( value ) {
										setAttributes( { fontSize: value } );
									},
									withSlider: true,
								} )
							)
						);
					}

					return null;
				}
			)
		);

		var emptyMessage = attributes.sourceType === 'manual'
			? __( 'No slides added yet.', TD )
			: ( dynamicLoaded ? __( 'No slides found for this source.', TD ) : __( 'Loading slides…', TD ) );

		var preview = slides.length > 0
			? el(
				Fragment,
				null,
				el(
					'div',
					{ className: 'swiper-container-wraper' },
					el(
						'div',
						{ className: 'swiper swiper-container', ref: sliderRef },
						el(
							'div',
							{ className: 'swiper-wrapper' },
							slides.map( function ( slide, index ) {
								return renderSlide( attributes, slide, index );
							} )
						)
					)
				),
				renderNavigation( attributes, { next: nextRef, prev: prevRef, pagi: pagiRef } )
			)
			: el( 'p', null, emptyMessage );

		var previewTemplateClass = getDesignTemplateClass( attributes );
		var wrapperProps = Object.assign( {}, blockProps, {
			className: ( blockProps.className ? blockProps.className + ' ' : '' ) + 'slider-block' + ( previewTemplateClass ? ' ' + previewTemplateClass : '' ),
		} );

		return el(
			'div',
			wrapperProps,
			inspector,
			preview
		);
	}

	wp.blocks.registerBlockType( 'all-in-one-slider/all-in-one-slider-block', {
		apiVersion: 3,
		title: __( 'Multi Builder Slider', TD ),
		icon: el( MainIcons ),
		category: 'widgets',
		attributes: attributesObject(),
		edit: Edit,
		save: Save,
		deprecated: [
			{
				apiVersion: 3,
				attributes: oldAttributesObject(),
				migrate: migrateDesignTemplate,
				save: LegacySaveV4,
			},
			{
				apiVersion: 3,
				attributes: legacyAttributesObject(),
				migrate: migrateLegacyPlaceholder,
				save: LegacySaveV3,
			},
			{
				apiVersion: 3,
				attributes: legacyAttributesObject(),
				migrate: migrateLegacyPlaceholder,
				save: LegacySaveV2,
			},
			{
				apiVersion: 3,
				attributes: attributesObject(),
				isEligible: function ( attributes, innerBlocks, extra ) {
					return !! ( attributes.sourceType && attributes.sourceType !== 'manual' && extra && extra.block && extra.block.originalContent );
				},
				save: LegacyDynamicSave,
			},
		],
	} );
} )( window.wp );
