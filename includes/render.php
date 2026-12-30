<?php
/**
 * Render helpers for dynamic block slides.
 *
 * @package multi-builder-slider
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function mbs_safe_color( $color ) {
	if ( ! is_string( $color ) || '' === trim( $color ) ) {
		return '#000';
	}
	$color = trim( $color );
	return preg_match( '/^[#a-zA-Z0-9(),.%\s\/-]+$/', $color ) ? $color : '#000';
}

function mbs_safe_url( $url ) {
	if ( ! is_string( $url ) ) {
		return '';
	}
	$url = trim( $url );
	if ( '' === $url || preg_match( '/^\s*(javascript|vbscript|data)\s*:/i', $url ) ) {
		return '';
	}
	return $url;
}

/**
 * Arrow SVG icons that match the block editor icons.
 */
function mbs_arrow_icons( $color, $type ) {
	$color = esc_attr( mbs_safe_color( $color ) );
	$icons = array(
		'arrow1' => array(
			'next' => '<svg class="bdt-arrow-icon" xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 32 32"><g fill="none" stroke="' . $color . '" stroke-width="1.5" stroke-linejoin="round" stroke-miterlimit="10"><circle cx="16" cy="16" r="15.12"></circle><path class="bdt-arrow-icon--arrow" d="M16.14 9.93L22.21 16l-6.07 6.07M8.23 16h13.98"></path></g></svg>',
			'prev' => '<svg class="bdt-arrow-icon" xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 32 32" transform="rotate(180)"><g fill="none" stroke="' . $color . '" stroke-width="1.5" stroke-linejoin="round" stroke-miterlimit="10"><circle cx="16" cy="16" r="15.12"></circle><path class="bdt-arrow-icon--arrow" d="M16.14 9.93L22.21 16l-6.07 6.07M8.23 16h13.98"></path></g></svg>',
		),
		'arrow2' => array(
			'next' => '<svg class="bdt-arrow-icon" fill="' . $color . '" height="28px" width="28px" viewBox="0 0 512 512"><g><g><path d="M441.773,240.915L207.106,6.248C203.106,2.248,197.679,0,192.021,0H85.355C66.349,0,56.831,22.979,70.27,36.418L289.852,256L70.27,475.582C56.831,489.021,66.349,512,85.355,512h106.667c5.658,0,11.084-2.248,15.085-6.248l234.667-234.667C450.104,262.754,450.104,249.246,441.773,240.915z M183.185,469.333h-46.327l198.248-198.248c8.331-8.331,8.331-21.839,0-30.17L136.858,42.667h46.327L396.518,256L183.185,469.333z"/></g></g></svg>',
			'prev' => '<svg class="bdt-arrow-icon" fill="' . $color . '" height="28px" width="28px" viewBox="0 0 512 512" transform="rotate(180)"><g><g><path d="M441.773,240.915L207.106,6.248C203.106,2.248,197.679,0,192.021,0H85.355C66.349,0,56.831,22.979,70.27,36.418L289.852,256L70.27,475.582C56.831,489.021,66.349,512,85.355,512h106.667c5.658,0,11.084-2.248,15.085-6.248l234.667-234.667C450.104,262.754,450.104,249.246,441.773,240.915z M183.185,469.333h-46.327l198.248-198.248c8.331-8.331,8.331-21.839,0-30.17L136.858,42.667h46.327L396.518,256L183.185,469.333z"/></g></g></svg>',
		),
		'arrow3' => array(
			'next' => '<svg class="bdt-arrow-icon" fill="' . $color . '" height="28px" width="28px" viewBox="0 0 512 512"><g><g><path d="M256,0C114.51,0,0,114.496,0,256c0,141.49,114.496,256,256,256c141.49,0,256-114.496,256-256C512,114.51,397.504,0,256,0z M256,478.39c-122.626,0-222.39-99.764-222.39-222.39S133.374,33.61,256,33.61S478.39,133.374,478.39,256S378.626,478.39,256,478.39z"/></g></g><g><g><path d="M359.974,218.832l-86.716-86.72c-20.542-20.543-53.794-20.545-74.339,0c-20.544,20.543-20.545,53.794,0,74.339L248.468,256l-49.549,49.549c-20.543,20.542-20.545,53.794,0,74.339c20.54,20.542,53.795,20.546,74.337,0l86.717-86.717c9.929-9.927,15.396-23.128,15.396-37.169S369.903,228.76,359.974,218.832z M336.209,269.403l-86.718,86.718c-7.407,7.407-19.398,7.408-26.806,0c-7.408-7.409-7.408-19.397,0-26.807l61.432-61.432c6.563-6.563,6.563-17.203,0-23.766l-61.432-61.432c-7.408-7.409-7.408-19.397,0-26.807c7.408-7.408,19.398-7.408,26.805,0l86.717,86.717C343.599,249.987,343.599,262.013,336.209,269.403z"/></g></g></svg>',
			'prev' => '<svg class="bdt-arrow-icon" fill="' . $color . '" height="28px" width="28px" viewBox="0 0 512 512" transform="rotate(180)"><g><g><path d="M256,0C114.51,0,0,114.496,0,256c0,141.49,114.496,256,256,256c141.49,0,256-114.496,256-256C512,114.51,397.504,0,256,0z M256,478.39c-122.626,0-222.39-99.764-222.39-222.39S133.374,33.61,256,33.61S478.39,133.374,478.39,256S378.626,478.39,256,478.39z"/></g></g><g><g><path d="M359.974,218.832l-86.716-86.72c-20.542-20.543-53.794-20.545-74.339,0c-20.544,20.543-20.545,53.794,0,74.339L248.468,256l-49.549,49.549c-20.543,20.542-20.545,53.794,0,74.339c20.54,20.542,53.795,20.546,74.337,0l86.717-86.717c9.929-9.927,15.396-23.128,15.396-37.169S369.903,228.76,359.974,218.832z M336.209,269.403l-86.718,86.718c-7.407,7.407-19.398,7.408-26.806,0c-7.408-7.409-7.408-19.397,0-26.807l61.432-61.432c6.563-6.563,6.563-17.203,0-23.766l-61.432-61.432c-7.408-7.409-7.408-19.397,0-26.807c7.408-7.408,19.398-7.408,26.805,0l86.717,86.717C343.599,249.987,343.599,262.013,336.209,269.403z"/></g></g></svg>',
		),
		'arrow4' => array(
			'next' => '<svg class="bdt-arrow-icon" fill="' . $color . '" height="28px" width="28px" viewBox="0 0 32 32"><path d="M25.468,14.508l-20.967,-0.008c-0.828,-0 -1.501,0.672 -1.501,1.499c-0,0.828 0.672,1.501 1.499,1.501l21.125,0.009c-0.107,0.159 -0.234,0.306 -0.377,0.439c-3.787,3.502 -9.68,8.951 -9.68,8.951c-0.608,0.562 -0.645,1.511 -0.083,2.119c0.562,0.608 1.512,0.645 2.12,0.083c-0,0 5.892,-5.448 9.68,-8.95c1.112,-1.029 1.751,-2.47 1.766,-3.985c0.014,-1.515 -0.596,-2.968 -1.688,-4.018l-9.591,-9.221c-0.596,-0.574 -1.547,-0.556 -2.121,0.041c-0.573,0.597 -0.555,1.547 0.042,2.121l9.591,9.221c0.065,0.063 0.127,0.129 0.185,0.198Z"/><g id="Icon"/></svg>',
			'prev' => '<svg class="bdt-arrow-icon" fill="' . $color . '" height="28px" width="28px" viewBox="0 0 32 32" transform="rotate(180)"><path d="M25.468,14.508l-20.967,-0.008c-0.828,-0 -1.501,0.672 -1.501,1.499c-0,0.828 0.672,1.501 1.499,1.501l21.125,0.009c-0.107,0.159 -0.234,0.306 -0.377,0.439c-3.787,3.502 -9.68,8.951 -9.68,8.951c-0.608,0.562 -0.645,1.511 -0.083,2.119c0.562,0.608 1.512,0.645 2.12,0.083c-0,0 5.892,-5.448 9.68,-8.95c1.112,-1.029 1.751,-2.47 1.766,-3.985c0.014,-1.515 -0.596,-2.968 -1.688,-4.018l-9.591,-9.221c-0.596,-0.574 -1.547,-0.556 -2.121,0.041c-0.573,0.597 -0.555,1.547 0.042,2.121l9.591,9.221c0.065,0.063 0.127,0.129 0.185,0.198Z"/><g id="Icon"/></svg>',
		),
	);

	return isset( $icons[ $type ] ) ? $icons[ $type ] : $icons['arrow1'];
}

function mbs_slide_style( $color, $font_size ) {
	$style = 'color:' . mbs_safe_color( $color );
	if ( is_string( $font_size ) && preg_match( '/^\d+(?:\.\d+)?(?:px|em|rem|%|vw|vh)?$/', $font_size ) ) {
		$style .= ';font-size:' . $font_size;
	}
	return $style;
}

/**
 * Render the inner content of one slide.
 */
function mbs_render_slide_inner( $attributes, $slide ) {
	$style     = mbs_slide_style( isset( $attributes['color'] ) ? $attributes['color'] : '#ffffff', isset( $attributes['fontSize'] ) ? $attributes['fontSize'] : '' );
	$title     = isset( $slide['title'] ) ? $slide['title'] : '';
	$title_url = mbs_safe_url( isset( $slide['titleUrl'] ) ? $slide['titleUrl'] : '' );

	$html = '<h3 class="aios-title" style="' . esc_attr( $style ) . '">' . esc_html( $title ) . '</h3>';
	if ( '' !== $title_url ) {
		$html = '<a href="' . esc_url( $title_url ) . '" target="_blank" rel="noopener"> ' . $html . '</a>';
	}

	if ( ! empty( $slide['datetime'] ) ) {
		$html .= '<div class="aios-date-time" style="' . esc_attr( $style ) . '">' . esc_html( $slide['datetime'] ) . '</div>';
	}
	if ( ! empty( $slide['content'] ) ) {
		$html .= '<div class="slide-content" style="' . esc_attr( $style ) . '">' . wp_kses_post( $slide['content'] ) . '</div>';
	}
	if ( ! empty( $slide['showButton'] ) && isset( $slide['buttonText'] ) && '' !== (string) $slide['buttonText'] ) {
		$button_url = mbs_safe_url( isset( $slide['buttonUrl'] ) ? $slide['buttonUrl'] : '' );
		$html      .= '<a href="' . esc_url( '' !== $button_url ? $button_url : '#' ) . '" class="aios-slider-button" target="_self" rel="noopener" style="' . esc_attr( $style ) . '">' . esc_html( $slide['buttonText'] ) . '</a>';
	}

	return $html;
}

/**
 * Render one slide.
 */
function mbs_render_slide( $attributes, $slide ) {
	$vertical   = isset( $attributes['verticalAlign'] ) ? $attributes['verticalAlign'] : 'center';
	$horizontal = isset( $attributes['textAlign'] ) ? $attributes['textAlign'] : 'center';
	$title      = isset( $slide['title'] ) ? $slide['title'] : '';

	$html = '<div class="swiper-slide">';
	if ( ! empty( $slide['imageUrl'] ) ) {
		$html .= '<div class="slider-image"><img src="' . esc_url( $slide['imageUrl'] ) . '" alt="' . esc_attr( $title ) . '"></div>';
	}
	$html .= '<div class="slider-content" style="' . esc_attr( 'justify-content:' . $vertical . ';align-items:' . $horizontal ) . '">' . mbs_render_slide_inner( $attributes, $slide ) . '</div>';
	$html .= '</div>';

	return $html;
}

/**
 * Render the navigation and pagination markup.
 */
function mbs_render_navigation( $attributes ) {
	$arrows = array_key_exists( 'arrowsEnable', $attributes ) ? $attributes['arrowsEnable'] : true;
	$dots   = array_key_exists( 'dotsEnable', $attributes ) ? $attributes['dotsEnable'] : true;
	if ( ! $arrows && ! $dots ) {
		return '';
	}

	$icons = mbs_arrow_icons( isset( $attributes['arrowColor'] ) ? $attributes['arrowColor'] : '#ffffff', isset( $attributes['nextPrevarrow'] ) ? $attributes['nextPrevarrow'] : 'arrow1' );
	$html  = '<div class="aios-navigation-pagi-wrap">';

	if ( $arrows ) {
		$html .= '<div class="aios-navigation-wrap">';
		$html .= '<div class="aios-button-next aios-navigation-btn" tabindex="0" role="button" aria-label="Next slide" aria-controls="swiper-wrapper-d642b4d7931f46a0"><div class="aios-link aios-link--arrowed">' . $icons['next'] . '</div></div>';
		$html .= '<div class="aios-button-prev aios-navigation-btn" tabindex="0" role="button" aria-label="Previous slide" aria-controls="swiper-wrapper-d642b4d7931f46a0"><div class="aios-link aios-link--arrowed">' . $icons['prev'] . '</div></div>';
		$html .= '</div>';
	}
	if ( $dots ) {
		$html .= '<div class="aios-pagination"></div>';
	}
	$html .= '</div>';

	return $html;
}

/**
 * Build Swiper settings for the saved block markup.
 */
function mbs_build_save_settings( $attributes ) {
	$slides_per_view = isset( $attributes['slidesPerView'] ) ? (int) $attributes['slidesPerView'] : 1;
	$slide_gap       = isset( $attributes['slidegap'] ) ? (int) $attributes['slidegap'] : 10;
	$block_id        = isset( $attributes['currentblockId'] ) ? $attributes['currentblockId'] : '';

	$settings = array(
		'loop'         => ! empty( $attributes['loop'] ),
		'spaceBetween' => $slide_gap,
		'autoplay'     => ! empty( $attributes['autoplay'] ) ? array(
			'delay'                => ! empty( $attributes['autoplayDelay'] ) ? (int) $attributes['autoplayDelay'] : 2500,
			'disableOnInteraction' => false,
		) : false,
		'slidesPerView' => $slides_per_view,
		'speed'         => isset( $attributes['sliderSpeed'] ) ? (int) $attributes['sliderSpeed'] : 500,
		'pauseOnHover'  => ! empty( $attributes['pauseOnHover'] ),
		'pagination'    => array(
			'type'      => isset( $attributes['paginationtype'] ) ? $attributes['paginationtype'] : 'bullets',
			'clickable' => true,
			'el'        => '#swiper-id' . $block_id . ' .aios-pagination',
		),
		'navigation'    => array(
			'nextEl' => '#swiper-id' . $block_id . ' .aios-button-next',
			'prevEl' => '#swiper-id' . $block_id . ' .aios-button-prev',
		),
	);

	if ( ! empty( $attributes['centeredSlides'] ) ) {
		$settings['centeredSlides'] = true;
	}
	if ( ! empty( $attributes['grabCursor'] ) ) {
		$settings['grabCursor'] = true;
	}
	if ( ! empty( $attributes['parallax'] ) ) {
		$settings['parallax'] = true;
	}
	if ( ! empty( $attributes['observer'] ) ) {
		$settings['observer']       = true;
		$settings['observeParents'] = true;
	}
	if ( ! empty( $attributes['effect'] ) && 'slide' !== $attributes['effect'] ) {
		$settings['effect'] = $attributes['effect'];
	}

	$settings['breakpoints'] = array(
		300  => array(
			'slidesPerView' => 1,
			'spaceBetween'  => 10,
		),
		768  => array(
			'slidesPerView' => $slides_per_view,
			'spaceBetween'  => $slide_gap,
		),
		1024 => array(
			'slidesPerView' => $slides_per_view,
			'spaceBetween'  => $slide_gap,
		),
	);

	return $settings;
}

/**
 * Turn block attributes into dynamic source arguments.
 */
function mbs_source_args_from_attributes( $attributes, $context_post_id = 0 ) {
	return array(
		'source_type'     => isset( $attributes['sourceType'] ) ? $attributes['sourceType'] : 'manual',
		'post_type'       => isset( $attributes['sourcePostType'] ) ? $attributes['sourcePostType'] : 'post',
		'count'           => isset( $attributes['sourceCount'] ) ? $attributes['sourceCount'] : 5,
		'post_id'         => isset( $attributes['sourcePostId'] ) ? $attributes['sourcePostId'] : 0,
		'field'           => isset( $attributes['sourceField'] ) ? $attributes['sourceField'] : '',
		'context_post_id' => $context_post_id,
	);
}

/**
 * Dynamic block render callback. Manual slides return the saved markup as-is.
 */
function mbs_render_block( $attributes, $content, $block ) {
	$source = isset( $attributes['sourceType'] ) ? $attributes['sourceType'] : 'manual';
	if ( 'manual' === $source ) {
		return $content;
	}

	$context_post_id = 0;
	if ( isset( $block->context['postId'] ) ) {
		$context_post_id = (int) $block->context['postId'];
	}
	if ( ! $context_post_id ) {
		$context_post_id = (int) get_the_ID();
	}
	if ( ! $context_post_id ) {
		$context_post_id = (int) get_queried_object_id();
	}

	$slides = (array) MBS_Dynamic_Source::get_slides( mbs_source_args_from_attributes( $attributes, $context_post_id ) );
	$block_id = isset( $attributes['currentblockId'] ) ? $attributes['currentblockId'] : '';
	$template = MBS_Design_Presets::get_valid_key( isset( $attributes['designTemplate'] ) ? $attributes['designTemplate'] : 'clean' );
	$wrapper_attributes = $template ? array( 'class' => 'mbs-template-' . $template ) : array();

	$html  = '<div ' . get_block_wrapper_attributes( $wrapper_attributes ) . '>';
	if ( empty( $slides ) ) {
		$html .= '<p>' . esc_html__( 'No slides found for this source.', 'multi-builder-slider' ) . '</p>';
		$html .= '</div>';
		return $html;
	}

	$settings = mbs_build_save_settings( $attributes );
	$html    .= '<div class="swiper-container-wraper" id="' . esc_attr( 'swiper-id' . $block_id ) . '">';
	$html    .= '<div class="swiper-container" data-settings="' . esc_attr( wp_json_encode( $settings ) ) . '">';
	$html    .= '<div class="swiper-wrapper">';
	foreach ( $slides as $slide ) {
		$html .= mbs_render_slide( $attributes, $slide );
	}
	$html .= '</div></div>';
	$html .= mbs_render_navigation( $attributes );
	$html .= '</div></div>';

	return $html;
}

/**
 * REST endpoint used by the block editor preview.
 */
function mbs_register_rest_routes() {
	register_rest_route(
		'mbs/v1',
		'/slides',
		array(
			'methods'             => 'GET',
			'callback'            => 'mbs_rest_get_slides',
			'permission_callback' => function () {
				return current_user_can( 'edit_posts' );
			},
			'args'                => array(
				'source_type'     => array(
					'type'     => 'string',
					'required' => true,
				),
				'post_type'       => array(
					'type'    => 'string',
					'default' => 'post',
				),
				'count'           => array(
					'type'    => 'integer',
					'default' => 5,
				),
				'post_id'         => array(
					'type'    => 'integer',
					'default' => 0,
				),
				'field'           => array(
					'type'    => 'string',
					'default' => '',
				),
				'context_post_id' => array(
					'type'    => 'integer',
					'default' => 0,
				),
			),
		)
	);
}

function mbs_rest_get_slides( $request ) {
	$args = array(
		'source_type'     => sanitize_key( $request->get_param( 'source_type' ) ),
		'post_type'       => sanitize_key( $request->get_param( 'post_type' ) ),
		'count'           => (int) $request->get_param( 'count' ),
		'post_id'         => (int) $request->get_param( 'post_id' ),
		'field'           => sanitize_text_field( $request->get_param( 'field' ) ),
		'context_post_id' => (int) $request->get_param( 'context_post_id' ),
	);

	return rest_ensure_response( array( 'slides' => MBS_Dynamic_Source::get_slides( $args ) ) );
}
